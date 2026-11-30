# 15 — CSS responsive, reveal & public assets

**Scope of this document.** This is a code-archaeology record of the lower half
of the single global stylesheet and of the entire `public/` tree:

- `src/styles/global.css` lines **940–1320** (the file is 1320 lines long), with
  short excursions upward where a rule in this half depends on one defined
  earlier: `grid-hairline` (444–451), `media-frame` (453–471), `icon-grid`
  (755–797), `app-grid` (799–805), and the root variables (39–107).
- `public/` recursively: eight root-level files, `img/og.png`, and the nine
  project image directories (66 files under `public/img/`).
- Cross-file collaborators that are **not** in `global.css` but are required to
  explain it: `src/layouts/BaseLayout.astro` (head links, pre-paint inline
  script, reveal script), `src/components/ScrollRuler.astro` (the only 1400px
  hide query and the runtime ruler gate), `src/components/SiteNav.astro` (the
  `data-nav-js` no-script fallback), `src/components/FamilyGrid.astro` (its own
  scoped media queries), `src/data/projects.ts` (`isPortraitShot`), and the
  image-using components (`ProjectHero`, `ShotGrid`, `AppCard`, `Orbit`,
  `TerminalPanel`, `index.astro`).

All line numbers are from the workspace as read for this note. **Code is
truth:** intent inferred from comments is labelled as intent; contradictions are
recorded in the final "Bugs / defects / risks" section.

---

## 1. Map of the assigned CSS territory

| Lines | Block | Role |
|---|---|---|
| 946–979 | tail of `.project-hero__meta`, `.share-bar` | project meta + link strip |
| 981–1075 | feature / shots / terminal | detail-page content grids |
| 1077–1131 | get it + link list | download/navigation panel |
| 1133–1151 | about | two-cell prose grid at larger widths |
| 1153–1202 | final CTA + footer | closing call-to-action, footer hairline grid |
| 1204–1215 | progressive reveal | `.js [data-reveal]` hidden → `in` shown |
| 1217–1283 | seven media queries | the complete responsive ladder in this file |
| 1285–1301 | keyboard parity polish | focus-visible mirrors of hover states |
| 1303–1320 | `prefers-reduced-motion` | global animation kill + specific resets |

A structural observation: the file is **not organised by breakpoint**. All
component base rules come first (1–1215), then all breakpoints (1217–1283), then
a late "polish" layer (1285–1301), then the reduced-motion override
(1303–1320). This means the polish layer deliberately re-declares some states
that were already declared earlier (e.g. `.share-bar a:hover` at 976 and again
at 1296) so that hover and keyboard focus can be stated together. The cascade
order is the mechanism: nothing uses `!important` except inside the final
reduced-motion block.

---

## 2. Rules continued from the previous area

### 2.1 `.project-hero__meta` tail (946–951)

The `gap: 0.5rem 1.25rem; margin-top: 1.5rem;` lines close the flex-wrap meta
row declared at `global.css:946` (`display:flex; flex-wrap:wrap;
justify-content:center`). `ProjectHero.astro:35–43` fills it with platform,
kind, status, licence chip and `<StarCount>`, separated by literal `·` spans.
At `max-width: 639px` (1234) the even-numbered spans — the `·` separators — are
hidden, because on a two-per-row wrap the separators would dangle at line ends.

### 2.2 `.share-bar` (953–979)

```css
.share-bar {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1px;
  width: fit-content;
  margin: 2rem auto 0;
  border: 1px solid var(--line);
  background: var(--line);
}
```

This is the same **1px hairline technique** used by `grid-hairline` (444),
`app-grid` (799) and the footer: the grid's own background is the line colour
and `gap: 1px` exposes it between cells; each cell repaints `var(--bg)`. The
outer `border` closes the hairline around the strip, and `width: fit-content`
plus `margin-inline: auto` centres it. Cells (962–975) are `display:flex` with
`min-height: 2.25rem`, mono 11px uppercase letter-spaced text in `--muted`,
with a 1px envelope and inverted hover. Exactly five children come from
`ProjectHero.astro:44–48`: one `<span>` "Links" plus four links (GitHub,
Issues, Releases, Docs). That count is why the `nth-child(odd)` fix at 1225
works (see §8.2). The original hover-only rule at 976 remains and is
intentionally duplicated for focus at 1296–1297.

### 2.3 Feature grid and shot grid (982–1051)

- `.feature-grid` is a 1px-gap grid with no line background; cells
  (`.feature-cell`, 986–989) only carry `border-top: 1px solid var(--line)` and
  `padding: 1.5rem`. The top border is the hairline. `.feature-cell__top`
  (990–993) is a space-between flex row for a mono HUD label and a control;
  `h3` gets `margin-top: 2rem` (995), `p` becomes muted 15px (998–1002).
  Consumer: `FeatureGrid.astro:7–10` and `apps/index.astro:29–32`.
- `.shot-grid` (1003–1005) is also a bare 1px-gap grid; the line comes from
  each `.shot-figure__head` and `.shot-figure__frame` having bottom borders
  (1010–1020). `.shot-figure` sets `background: var(--bg)`; the tick overlay
  inside the frame is dimmed to `opacity: .6` (1021–1023).
- `.shot-figure__full` (1024–1040) is the "Full size ↗" affordance,
  absolutely positioned bottom-right with a translucent `color-mix(in srgb,
  var(--bg) 80%, transparent)` plate plus `backdrop-filter: blur(6px)`. It is
  `opacity: 0` by default and revealed on **both** `a:hover` and
  `a:focus-visible` (1038–1039) — an early instance of the keyboard-parity
  convention formalised at 1285.
- `.shot-figure--wide, .shot-figure--full { grid-column: 1 / -1 }` (1049–1051)
  is what lets the first/last figures span the grid. The *decision* to apply
  those classes is in components, not CSS:
  - `ShotGrid.astro:8` — `wideFirst = shots.length > 2 && !isPortraitShot(shots[0].src)`;
    first figure wide when true, or whenever there is only one shot.
    Last figure `--full` when `index === shots.length-1 && wideFirst && (shots.length-1) % 2 === 1` — i.e. only to balance an odd trailing cell after a wide first cell.
  - `index.astro:71` — home-page "selected screens" uses only the wide-first
    condition, with `shot-figure--full` never applied.

### 2.4 Terminal (1053–1075)

`.terminal` is the fallback artwork for CLI projects with no screenshots:
`border: 1px solid var(--line)`, `background: var(--bg-sunken)`. The bar is a
space-between flex with a bottom hairline (1057–1061); `pre` scrolls
horizontally, uses mono 13px/1.7 and `--ink` (1063–1069); `img, video` inside
are full-width/auto-height (1071–1075). `TerminalPanel.astro:8` is the
`data-reveal` figure; its terminal image is `width="1400"`, `loading="lazy"`,
`decoding="async"` (TerminalPanel.astro:20–23). `ProjectHero.astro:83–85`
renders the terminal instead of a hero figure when `project.shots.length === 0`
(only Polymath today).

### 2.5 Get it (1077–1131)

`.getit` is a single-column grid with 1px gap (1078–1082); both children get
`min-width: 0` (preventing grid blowout from long URLs) and `padding: 1.5rem`
(1083–1087). Headings use `clamp(1.5rem, 2.5vw, 2.25rem)` (1088–1091); body
copy is muted with `max-width: 40rem` (1092–1096). `.getit__checks`
(1097–1104) is a wrapping flex row of muted 14px platform/licence chips.
`.getit__side` (1105–1110) is a centred column with 0.75rem gaps — it holds
the download list. `.link-list` (1111–1131) repeats the hairline pattern:
`border-top`, each `a`/`div` a space-between flex row with `border-bottom`,
0.85rem vertical padding, `small` in faint mono 11px. At `min-width: 1024px`
(1267) the panel becomes `minmax(0,7fr) minmax(0,4fr)`.

### 2.6 About (1133–1151)

`.about-grid` is a 1px-gap grid but **without a line-coloured background**, so
the separation is simply the page background showing through — a deliberate
lighter variant of `grid-hairline`. Cells pad 1.5rem; paragraphs are muted with
1rem then 0.75rem spacing. `.about-method` is a 2px `--accent` left rule with
1rem left padding — quoting/method emphasis in `index.astro:94–101`. It becomes
two columns at `min-width: 1024px` (1268).

### 2.7 Final CTA and footer (1153–1202)

- `.final-cta` (1154–1166) centres with `padding-block: clamp(4rem, 9vw, 7rem)`;
  `h2` is `clamp(2.25rem, 6vw, 4.5rem)` capped at 52rem; `p` capped at 36rem.
- `.site-footer` (1167–1169) is just a top hairline.
- `.footer-grid` (1170–1179) uses the familiar `gap: 1px` +
  `background: var(--line)` technique; `.footer-cell` repaints `var(--bg)`,
  pads `var(--gutter)` inline and 1.5rem block. Lists are a 0.6rem-gap column;
  links are muted 14px; `.footer-brand .nav-logo` is forced to `--ink-strong`.
- `.footer-bottom` (1194–1202) is a wrapping space-between flex row with its
  own top hairline and 1rem block padding.
- Note: `.footer-grid` is given `grid-template-columns: repeat(4, minmax(0,
  1fr))` **twice** — at `min-width: 768px` (1260) and again at `min-width:
  1024px` (1269) — along with the same `.footer-brand { grid-column: 1 / -1 }`
  (1261 and 1270). The 1024 pair is a no-op duplicate; see §15.

---

## 3. Surface hairlines and the 1px-gap family

Three different implementations coexist, all serving the "precision
instrument" paper/ink aesthetic declared at `global.css:1–5`:

| Construct | Where | How the line is made |
|---|---|---|
| `.grid-hairline` | 444–451 | `gap: 1px` + `background: var(--line)` + top border; children repaint `--bg` |
| `.app-grid` | 799–805 | identical, plus `border-block: 1px solid var(--line)` |
| `.family-grid` | `FamilyGrid.astro:11–21` | identical to `.app-grid`; **scoped in the component**, not in `global.css` |
| `.footer-grid` | 1170–1179 | `gap: 1px` + line background, no outer border |
| `.share-bar` | 953–961 | `gap: 1px` + line background + full 1px border |
| `.feature-grid` / `.shot-grid` / `.about-grid` | 982, 1003, 1134 | `gap: 1px` only; each cell supplies its own top/bottom border |

Because `--line` is theme-dependent (`rgba(16,16,20,.16)` light at 49,
`rgba(242,241,238,.15)` dark at 82), every hairline flips with the theme
without any extra rules. `.app-grid > *`, `.grid-hairline > *` and
`.family-grid > *` repaint `--bg` so the 1px gaps survive.

`.family-grid` is worth calling out because it is the *only* part of this grid
family not in `global.css`: its scoped `<style>` sets base `grid`, `gap: 1px`,
line background, border-block, then `@media (min-width: 640px) → 2 columns`
(`FamilyGrid.astro:17–19`) and `@media (min-width: 1024px) → 4 columns`
(20–22). By contrast `.app-grid` in `global.css` goes 1 → 2 (1239) → 3 (1266)
and stays at 3 (1273). So the home page's nine cards (which use `.app-grid`
directly in `index.astro:62`) show 3-across on desktop, while the "family"
listing on `/apps/` shows 4-across.

---

## 4. Icon grid: three columns and tile sizing

Base rules at `global.css:755–797`:

- `.icon-grid` (755–761): `grid-template-columns: repeat(3, minmax(0,1fr))`,
  `justify-items: center`, `gap: 1rem 0.75rem`, `margin-top: 2.5rem`. Three
  columns are chosen because nine projects divide evenly into 3×3 — this grid
  is the compact "all projects" strip on `/apps/`.
- `.icon-tile` (762–771): flex column, centred, `gap: .5rem`, `width: 100%`,
  `max-width: 6rem`, `min-width: 0` — the caps keep long names from widening a
  column; `span` at 779–787 uses `overflow-wrap: anywhere` for the same reason.
- `.icon-tile img` (772–778): `3.5rem × 3.5rem`, `object-fit: contain`, a soft
  black drop-shadow, and `transition: transform 300ms var(--ease)`.
- Hover/focus parity at 788–794 lifts the image `translateY(-4px)` and switches
  the caption to `--app-ink` (the per-project identity colour from 92–100 /
  103–111). `:active` (796–798) reduces the lift to `-2px`.
- Responsive upgrades: at `min-width: 768px` (1257–1259) gap grows to
  `1.25rem 2rem`, tile to `6rem`, image to `5rem`. At `min-width: 1280px`
  (1281) `.icon-grid { margin-top: 0; width: 20rem; }` — it becomes the fixed
  right-hand column of `.apps-intro` (1274–1279).
- Reduced motion: `.icon-tile:active img` is in the transform reset at 1315,
  and the 300ms transition is killed by the universal 0.01ms rule at 1305–1309.

Consumer: `index.astro:54` renders these tiles with `width="80" height="80"`,
`loading="lazy"`, `decoding="async"` and the caption span.

---

## 5. Media frames and aspect-ratio handling

Base at `global.css:453–471`:

- `.media-frame` (453–458): `position: relative` (anchor for absolute ticks and
  the "Full size" badge), `overflow: hidden`, sunken background placeholder,
  default `aspect-ratio: 16 / 10`.
- `.media-frame img` (459–464): `width:100%; height:100%; object-fit:cover` —
  the frame, not the intrinsic image, decides the visible rectangle — and a
  **single** `transition: transform 500ms var(--ease)`.
- Variants: `--video` = `16 / 9` (465–467), `--portrait` = `9 / 20` (468–470),
  and the specificity bump `.app-card__shot.media-frame--portrait { aspect-ratio:
  4 / 5 }` (471) so a portrait capture in a small card is not absurdly tall.
- `isPortraitShot()` (`projects.ts:538`) decides the class:
  `/\/img\/(ironpulse|calcsuite|discounthunter)\//.test(src)` — only those three
  Android projects are phone captures; everything else takes the video frame
  (or plain 16/10 when no variant class is passed by `index.astro:76`).
- **Transition deduplication**: the hover zoom is declared *once* for both
  pointer and keyboard at `global.css:1288–1289`
  (`.shot-figure a:hover .media-frame img, .shot-figure a:focus-visible .media-frame img { transform: scale(1.015); }`).
  The transition that animates it lives once at 463, and the reduced-motion
  cancellation also lists the two selectors together at 1317–1318. There is no
  second `transform` declaration for focus anywhere else. The stray
  `.app-card__shot img { transition: none }` at 1313 is redundant belt-and-braces
  because that element already inherits `.media-frame img`'s transition and the
  universal 0.01ms rule at 1307 applies to it too.

---

## 6. The progressive reveal system

### 6.1 CSS side (`global.css:1204–1215`)

```css
.js [data-reveal] {
  opacity: 0;
  transform: translateY(22px);
  filter: blur(6px);
  transition: opacity 700ms var(--ease), transform 700ms var(--ease),
              filter 700ms var(--ease), background-color 150ms ease;
}
.js [data-reveal='in'] { opacity: 1; transform: none; filter: blur(0); }
```

Key points:

- Everything is gated on `.js`, an opt-in class added by the **pre-paint**
  inline script in `BaseLayout.astro:66`. Without JavaScript the selectors never
  match and all content is visible by default — progressive enhancement, not
  graceful degradation by `hidden` attribute.
- Hidden state is a three-part effect: 22px downward offset, 6px Gaussian blur,
  zero opacity. All three animate on the same `700ms var(--ease)`
  (`cubic-bezier(.16,1,.3,1)`, defined at 63) — a fast-out/slow-in cinematic
  curve shared with the hero wordmark and card accents.
- `background-color 150ms ease` in the same transition list matters because
  several `data-reveal` elements are also `.app-card` anchors, whose own
  background changes to `--bg-sunken` on `:active` (835).
- `in` is an attribute *value*, set by JS, not a class. `observer.unobserve()`
  means the transition plays once per element per page load.

### 6.2 JS side (`BaseLayout.astro`)

- `BaseLayout.astro:85–90`: a 2500 ms failsafe timer. If
  `document.documentElement.dataset.revealReady !== '1'`, it **removes `.js`**,
  instantly revealing everything. This covers module/script load failure, a
  thrown exception before line 103, or an environment where the deferred script
  never executes. The trade-off is that a legitimately slow main thread can
  drop all reveals; the chosen compromise favours content visibility.
- `BaseLayout.astro:103–123`: the working module. It sets `revealReady = '1'`
  first (103), queries every `[data-reveal]` (105), and:
  - with `IntersectionObserver`: `rootMargin: '0px 0px -6% 0px'`,
    `threshold: 0.04` (115) — an element must be at least 4% visible and 6% of
    the viewport above the bottom edge must be crossed; on intersection it
    sets `data-reveal="in"` and unobserves (111–112);
  - assigns an inline `transitionDelay` of 0/45/90/135/180/225 ms — the source computes `Math.min(index % 6, 5) * 45` and appends `ms`
    (117–119): a repeating 0/45/90/135/180/225 ms stagger across the document
    order, capped so the sixth, seventh, … element all share 225 ms. The delay
    applies to *all* transitions listed in the CSS rule, including the
    150 ms background change.
  - without `IntersectionObserver`: sets every element to `in` immediately
    (121–122).
- `data-reveal-group` (`FeatureGrid.astro:7`, `ShotGrid.astro:9`,
  `apps/index.astro:29`, `index.astro:68`) is a **markup-only** hook; no CSS in
  this file or BaseLayout selects it. Staggering is purely by global DOM index.
- Consumers carrying `data-reveal`: `AppCard.astro:21`, `FeatureGrid.astro:10`,
  `GetIt.astro:43,62`, `ProjectHero.astro:57,83`, `ShotGrid.astro:14`,
  `TerminalPanel.astro:8`, `index.astro:71,94,100`, `apps/index.astro:30–32`.

### 6.3 Reduced-motion interaction

`.js [data-reveal]` is forced to `opacity:1; transform:none; filter:none` at
1310, so the reveal never hides content for users who ask for less motion even
though `.js` is still present and `in` is still eventually added. Inline
`transition-delay` values remain set but are inert because opacity is already
1 and duration is 0.01ms (see §10).

---

## 7. Keyboard parity and restrained active feedback (1285–1301)

This block exists to make `:focus-visible` indistinguishable from `:hover`
without doubling every declaration in the base rules:

- `.nav-cell:active { opacity: .7 }` and
  `.nav-cta:active { opacity:.7; transform: translateY(1px) }` (1286–1287) —
  tactile press feedback for the GitHub/theme buttons and the Explore CTA.
- 1288–1289 — the deduplicated shot-image zoom (§5).
- 1290–1293 — one shared transition for `.link-list a`, `.share-bar a`,
  `.hero-link`, `.footer-cell a`: 120ms color / background-color /
  text-decoration-color / transform on `var(--ease)`.
- 1294–1301 — the four hover/focus pairs:
  - link-list: `--accent-ink` + `translateX(.35rem)`;
  - share-bar: inverted background/foreground (re-declares the 976 rule with
    focus added);
  - hero-link: `--ink-strong` + `text-decoration-color: currentColor`;
  - footer links: `--ink-strong` + underlined with `--line-strong` and 3px
    offset.
- The global `:focus-visible { outline: 2px solid var(--accent-ink); outline-offset: 2px }`
  at 157–160 is the always-on indicator; these block rules are the *stylistic*
  mirror, not a replacement.
- Reduced motion strips the `translateX` from link-list at 1319 but leaves the
  colour changes and underlines intact (they become instantaneous).

---

## 8. Every media query in `global.css`, and why it exists

The file has exactly seven width queries plus one preference query. Breakpoints
are 640 / 768 / 1024 / 1280 (up) and 639 / 767 / 1023 (down) — i.e. the
down-queries stop one pixel below their up counterparts, so no rule pair is
both active at once.

### 8.1 `@media (max-width: 1023px)` — 1217–1222

- `.galaxy` gets a vertical `mask-image` / `-webkit-mask-image` fading the
  decoration out from 38% to 68% of its height; below 1024 the icon galaxy
  would otherwise compete with content.
- `.galaxy__upright img { opacity: 0.6 }` further quiets the orbit icons.
- `.tick--tl, .tick--bl { left: 0 }` and `.tick--tr, .tick--br { right: 0 }`
  pin the corner registration marks to the frame edge; at ≥1024 they move 6px
  inward (1264–1265) because the page gutter is large enough for the offset.

### 8.2 `@media (max-width: 639px)` — 1223–1236

Phone-only compaction:

- 1224 `--gutter: 1.25rem` (base 1.5rem at 56; ≥640 uses 2rem at 1238).
- 1225 `.share-bar > :last-child:nth-child(odd) { grid-column: 1 / -1 }` —
  with five children in a two-column grid, the 5th ("Docs") would be a lonely
  half-width cell; making it span both columns balances the strip. Scoped with
  `>` so nested links can't be affected, and `nth-child(odd)` so it only fires
  when the child count is actually odd.
- 1226 `.hero-wordmark { white-space: normal }` allows the big wordmark to wrap
  on narrow screens (base rule keeps it on one line).
- 1227–1229 `.galaxy__arm:nth-child(n + 4) { display: none }` drops the last three
  of the six `Orbit.astro:5` arms; `--far: -60vmax` shortens the remaining
  travel; upright tiles shrink to 2.75rem (from 3.5–5rem).
- 1230–1233 `.project-hero__actions` becomes a 2-column grid; every `.btn` is
  full width; the primary "Get …" button spans both; and if there are an even
  number of children the last one also spans both. With four or five buttons
  (see `ProjectHero.astro:18–25`) this yields a clean 1 / 2 / 2 / … stack.
- 1234 hides the `·` separators in `.project-hero__meta` (§2.1).
- 1235 reduces `.badge` font-size to 9.5px for the licence/platform chips.

### 8.3 `@media (min-width: 640px)` — 1237–1245

- 1238 `--gutter: 2rem`.
- 1239 `.app-grid` → 2 columns (base is 1).
- 1240 `.galaxy__upright` → 5rem (from 3.5rem base).
- 1241 `.share-bar` → `auto repeat(4, minmax(0, auto))`: five columns matching
  its five children exactly, so the phone-only odd-child full-width rule at
  1225 is irrelevant above 640.
- 1242 `.hero-actions` switches from a column to a wrapping row
  (base at 726–733).
- 1243 `.feature-grid` → 3 columns.
- 1244 `.shot-grid` → 2 columns; this is what makes `shot-figure--wide/--full`
  spanning meaningful.

### 8.4 `@media (max-width: 767px)` — 1246–1251

Mobile navigation only:

- 1247 positions `.mobile-nav` absolutely below the sticky nav with
  `inset-inline: 0` and `z-index: 49` (one below `.site-nav`'s 50).
- 1248–1250 **no-JS failsafe**: `html:not([data-nav-js]) .nav-toggle {display:none}`
  hides a button that cannot work, while
  `html:not([data-nav-js]) .mobile-nav[hidden] { display:block; opacity:1; transform:none }`
  overrides the `hidden` attribute so links remain reachable. `data-nav-js` is
  set by `SiteNav.astro` only after both toggle and panel are found; with JS the
  panel animates and `hidden` is honoured (SiteNav `setOpen`). This mirrors the
  `.js` reveal failsafe in spirit.

### 8.5 `@media (min-width: 768px)` — 1252–1262

Desktop-nav and larger-tile threshold:

- 1253–1256 `.nav-links` and `.nav-cta` become flex, `.nav-toggle` and
  `.mobile-nav` are hidden — the burger exists only below 768.
- 1257–1259 icon grid spacing/tile growth (§4).
- 1260–1261 footer → 4 columns with the brand spanning all four (repeated at
  1024, §2.7).

### 8.6 `@media (min-width: 1024px)` — 1263–1271

- 1264–1265 corner ticks move inward 6px.
- 1266 `.app-grid` → 3 columns (from 2).
- 1267 `.getit` → 7fr / 4fr main-to-side split.
- 1268 `.about-grid` → 2 columns.
- 1269–1270 duplicate footer 4-column + brand span.

### 8.7 `@media (min-width: 1280px)` — 1272–1283

Wide-desktop layout:

- 1273 re-declares `.app-grid` at 3 columns — a no-op relative to 1266 (see §15).
- 1274–1279 `.apps-intro` becomes a grid of `minmax(0,1fr) 20rem`, vertically
  centred with a 3rem gap: intro copy on the left, icon grid on the right.
- 1280 `.apps-intro--single { display: block }` — when there is no intro copy,
  the icon grid is not forced into a two-column frame.
- 1281 `.icon-grid { margin-top: 0; width: 20rem }` matches the right column.
- 1282 `.hero-inner { min-height: min(calc(100svh - var(--nav-h)), 56rem) }` —
  a full-viewport hero capped at 56rem so it never becomes a vast empty band on
  tall screens; `svh` avoids mobile URL-bar jump.

### 8.8 Where 1400px actually lives

There is **no 1400px width query in `global.css`**. The scroll ruler is gated
in two other places:

- `BaseLayout.astro:68–70` — pre-paint
  `matchMedia('(pointer: fine) and (hover: hover) and (min-width: 1400px)')`,
  combined with `prefers-reduced-motion` to set
  `documentElement.dataset.ruler = off | static | on`.
- `ScrollRuler.astro:250–255` — the same expression is re-evaluated at runtime
  with change listeners; `ScrollRuler.astro:74–84` hides the ruler for `off`
  and removes the native scrollbar for `on`.
- The **only CSS hide query** is component-scoped: `ScrollRuler.astro:212–216`
  `@media (max-width: 1399px) { html[data-ruler] .ruler { display: none } }` —
  a belt-and-braces visual guard one pixel below the JS threshold.
- `ScrollRuler.astro:217–229` additionally disables tick/letter animations and
  hides `.ruler__letters` under reduced motion (the `static` mode).
- `SectionFrame.astro:12` emits `data-ruler-label` used by the ruler's letter
  strip; `index.astro:14` labels the hero too.

---

## 9. `prefers-reduced-motion: reduce` (1303–1320) — what dies, what survives

### Disabled / neutralised

| Declaration | Line | Effect |
|---|---|---|
| `html { scroll-behavior: auto }` | 1304 | overrides the global smooth scrolling at 121 |
| `*,*::before,*::after { animation-duration:.01ms !important; animation-iteration-count:1 !important; transition-duration:.01ms !important }` | 1305–1309 | universal kill switch; includes the 700ms reveal, 500ms image zoom, 300ms tile/icon lifts, 220ms nav panel, wordmark keyframes, ruler keyframes, burger bars |
| `.js [data-reveal] { opacity:1; transform:none; filter:none }` | 1310 | reveals are never hidden/blurred/offset |
| `.hero-wordmark__letter { animation:none; opacity:1; transform:none; clip-path:none }` | 1311 | removes the materialise keyframes at 700–716 entirely |
| `.galaxy { display:none }` | 1312 | removes the animated decorative layer rather than just freezing it |
| `.app-card__shot img { transition:none }` | 1313 | explicit removal of the inherited media-frame transition |
| `.btn:active, .icon-tile:active img, .app-card:active, .shot-figure a:hover/focus-visible .media-frame img, .link-list a:hover { transform:none; padding-left:0 }` | 1314–1319 | removes press lifts, the 1.015 hover zoom, and the link-list nudge |

### Still present (instantly applied)

- All **colour and background changes** on hover/focus: `.share-bar a`,
  `.hero-link`, `.footer-cell a`, `.link-list a` (1294–1301), `.app-card::before`
  top rule (815–825), `.nav-cell`/`.nav-cta` opacity press (1286–1287), the
  `.shot-figure__full` opacity reveal (1024–1040). They become instantaneous
  rather than animated, which is the intended reduced-motion behaviour.
- `data-reveal="in"` is still set by the observer and the 45ms inline
  `transitionDelay` values are still written; with 0.01ms durations and
  always-visible opacity they have no visible effect.
- The scroll ruler still renders in `static` mode (fine pointer + ≥1400px +
  reduced motion) with numeric readout and labels; only tick/letter animations
  are removed (`ScrollRuler.astro:217–229`), and the JS velocity colour effects
  are skipped because `root.dataset.ruler !== 'on'` (`ScrollRuler.astro:300,357`).
- Mobile burger shape change (`SiteNav.astro` scoped `@media (prefers-reduced-motion: reduce) { .burger span { transition:none } }`) still toggles instantly.
- `backdrop-filter: blur(12px)` on `.site-nav` (479) and `blur(6px)` on
  `.shot-figure__full` (1028) are static filters, not motion, and are not
  disabled.

---
## 10. Public asset architecture (root)

All of `public/` is copied verbatim to the site root by Astro; paths are
absolute from `/`. Deploy target is GitHub Pages at
`https://juggybob.github.io` (`astro.config.mjs`: `site`, `trailingSlash:
'ignore'`, `build.format: 'directory'`, `inlineStylesheets: 'auto'`,
`sitemap()` integration, `compressHTML: true`).

| File | Size | Dimensions / structure | Purpose |
|---|---|---|---|
| `.nojekyll` | 0 B | empty | Tells GitHub Pages not to run Jekyll, so dotfiles and extensionless manifest files are served as-is |
| `favicon.ico` | 3,559 B | ICO with **3 embedded PNG frames**: 16×16 (538 B @ offset 54), 32×32 (1,240 B @ 592), 48×48 (1,727 B @ 1,832) | Legacy multi-resolution favicon; `BaseLayout.astro:58` links it with `sizes="any"` |
| `favicon.svg` | 1,068 B | 256×256 viewBox; `#101014` square, `#f2f1ee` "J"/"B" letterforms, 26×6px `#74aaff` accent bar at (220,232) | Modern favicon and PWA "any" icon; `BaseLayout.astro:59`, `site.webmanifest` icons[0] |
| `apple-touch-icon.png` | 5,120 B | 180×180 | iOS home-screen icon; `BaseLayout.astro:60` |
| `icon-192.png` | 5,458 B | 192×192 | PWA launcher icon; `site.webmanifest` icons[1] |
| `icon-512.png` | 14,243 B | 512×512 | PWA launcher icon; `site.webmanifest` icons[2] |
| `site.webmanifest` | 621 B | JSON | PWA metadata; `BaseLayout.astro:61` |
| `robots.txt` | 78 B | text | Crawler rules + sitemap pointer; crawlers request it at the conventional path (not linked in HTML) |
| `img/og.png` | 61,661 B | 1200×630 | Default Open Graph / Twitter card image; `BaseLayout.astro:17` default `image`, emitted at 45–52 |

### 10.1 `favicon.svg` anatomy

The SVG uses the same vector-outline technique as the three project icons
below: a `translate(...) scale(0.170000 -0.170000)` transform (negative Y for
SVG's inverted axis) around glyph paths, filled `#f2f1ee` on a `#101014`
rectangle. The small blue bar is the visual link to `--accent-ink` in dark mode
(`global.css:83`). Because it is `sizes="any"`/`purpose: "any"`, browsers can
scale it losslessly; the ICO covers the fallback path and legacy tab UIs.

### 10.2 `site.webmanifest` fields

```json
{
  "name": "JuggyBob", "short_name": "JuggyBob",
  "description": "Nine independent software projects by Ivan, published as JuggyBob.",
  "start_url": "/", "display": "minimal-ui",
  "background_color": "#101014", "theme_color": "#101014",
  "icons": [ favicon.svg (any), icon-192.png (192x192), icon-512.png (512x512) ]
}
```

`minimal-ui` keeps a small browser chrome rather than pretending to be a full
app; both colours match the dark theme's `--bg` (`global.css:75`) and the
`<meta name="theme-color" content="#101014">` in `BaseLayout.astro:37` (which
the pre-paint script at 78 updates to `#f2f1ee` for light theme). Every icon is
`purpose: "any"` — there is no `maskable` variant (see §15).

### 10.3 `robots.txt`

```
User-agent: *
Allow: /

Sitemap: https://juggybob.github.io/sitemap-index.xml
```

Allow-all, with the sitemap URL matching `astro.config.mjs` `site` and the
`@astrojs/sitemap` output. `BaseLayout.astro:62` also emits
`<link rel="sitemap" href="/sitemap-index.xml" />`. `noindex` pages
(`BaseLayout` `noindex` prop → `<meta name="robots" content="noindex">` at 39)
override the allow-all at page level — used by the 404 page.

---

## 11. Image directories: nine projects, 66 files

All artwork is in `public/img/<project-slug-or-dir>/`. Inventory below gives
exact pixel dimensions read from PNG IHDR / WebP VP8 headers.

| Directory | Icon PNG | Hero | Screenshots | Orientation / notes |
|---|---|---|---|---|
| `ironpulse/` | 256×256, 73,448 B | `home.webp` 720×1600 | `plan`, `workout`, `history`, `progress`, `appearance`, `export`, `superset` — all 720×1600 | Phone capture; portrait regex matches. Largest icon PNG in the set |
| `calcsuite/` | 256×256, 9,620 B | `calculator.webp` 720×1600 | `scientific`, `graphing`, `tools`, `preferences`, `circuits`, `explanations`, `converters`, `accent` — all 720×1600; **plus unreferenced `search.webp` and `settings.webp` at 900×2000** | Phone capture; portrait regex matches |
| `discounthunter/` | 256×256, 38,527 B | `feed.webp` 900×2000 | `appearance` 720×1600; `settings`, `search`, `detail`, `wishlist` 900×2000; `where-to-buy` 720×1600 | Phone capture; portrait regex matches. Directory name differs from slug `discount-hunter` (§15) |
| `codescope/` | 256×256, 14,124 B | `report.webp` 1800×976 | `setup` 1800×976; `report-doc`, `config-doc` 1800×1115 | Windows desktop; landscape |
| `pixelforge/` | 256×256, **2,036 B** | `home.webp` 1400×875 | `media-tools`, `ai-upscaling`, `video-upscaler`, `image-converter`, `pipelines` (1400×877), `ocr`, `queue` — 1400×875 except pipelines | Windows desktop; smallest icon, likely a flat mark |
| `androidforge/` | **512×512**, 33,926 B | `tool-database.webp` 1400×761 | `ownership`, `triage`, `overview`, `setup` — all 1400×761 | Desktop companion captures; only 512px icon |
| `decouple-anything/` | 1024×1024, 42,474 B + **`icon.svg` 5,370 B (unreferenced source)** | **`demo.svg` 1200×600** (vector terminal capture, 4,127 B) | `terminal.webp` 1200×675 | CLI project; hero is the only served SVG besides `favicon.svg`; `isVector` path applies |
| `repro-anything/` | 1024×1024, 38,182 B + **`icon.svg` 4,565 B (unreferenced source)** | `demo.webp` 1280×720 | `demo.webp` again (same file as hero) | CLI project; deliberately reuses one real terminal capture |
| `polymath/` | 1024×1024, 28,604 B + **`icon.svg` 3,247 B (unreferenced source)** | **`icon.png` itself** (no graphical UI) | none — `ProjectHero.astro:83` renders `TerminalPanel` instead | Harness; hero caption "No graphical interface · a command-line harness" |

### 11.1 Portrait vs landscape

`isPortraitShot` (`projects.ts:536–539`, comment "Phone captures are portrait;
render them in a taller frame") returns true only for paths containing
`/img/ironpulse/`, `/img/calcsuite/` or `/img/discounthunter/`. Those assets are
720×1600 or 900×2000 (aspect ≈ 0.45), exactly matching `.media-frame--portrait`'s
`9 / 20` (0.45). Everything else is landscape (≈1.6–1.84) and uses
`.media-frame--video` or the plain 16/10 frame. The one exception is Polymath's
square icon-as-hero, which is object-fit-cropped into a video frame.

### 11.2 The three typographic white/black icons and their SVGs

`polymath/icon.svg`, `repro-anything/icon.svg` and `decouple-anything/icon.svg`
are each 1024×1024 with a solid `#ffffff` rectangle and `#000000` letterform
paths (multi-glyph wordmarks built from the same outline family seen in
`favicon.svg` — e.g. Polymath's "P … M", Repro's "R …", Decouple's "D …").
`icon.png` in each directory is the 1024×1024 rasterisation of that exact SVG.

**Why PNG is referenced but SVG is kept:** every consumer of the `project.icon`
field treats it as a raster with explicit intrinsic dimensions and loading
hints —
`ProjectHero.astro:13` (96×96, eager), `AppCard.astro:40` (72×72, lazy),
`Orbit.astro:22–26` (80×80, eager), `index.astro:54` (80×80, lazy),
`404.astro:20` (40×40, lazy), `GetIt`/`SiteFooter` as applicable — so a single
PNG path in `projects.ts` services all of them uniformly. The SVGs are the
editable master artwork (same outline language as `favicon.svg`), retained for
regeneration and in case a crisp vector render is wanted later; nothing in
`src/` references those three files. The *other* SVG, `decouple-anything/demo.svg`,
**is** served because it is a hero screenshot, and its `isVector` detection
(`ProjectHero.astro:9`, `ShotGrid.astro:12`) gives it smaller declared
dimensions (720×405) than raster captures.

---

## 12. Asset loading strategies

| Location | Attributes | Reason |
|---|---|---|
| `ProjectHero.astro:63–71` hero image | `loading="eager" decoding="async" fetchpriority="high"`, `width/height` 720×405 for vectors, 1400×875 otherwise | The hero is the LCP candidate on detail pages; only image in the codebase with `fetchpriority` |
| `ProjectHero.astro:13` hero icon | `loading="eager" decoding="async"`, 96×96 | Above the fold, tiny |
| `Orbit.astro:22–26` galaxy icons | `loading="eager" decoding="async"`, 80×80 | Decorative but part of first paint; hidden from a11y with `aria-hidden`/`alt=""` |
| `AppCard.astro:30–40` card shot + icon | `loading="lazy" decoding="async"`, hero declared 256×256 for SVG else 720×1600; icon 72×72 | Nine cards on the home page; defer off-screen work |
| `ShotGrid.astro:22–28` screenshots | `loading="lazy" decoding="async"`, dimensions 720×405 vector else 1400×875 | Detail-page galleries below the fold |
| `index.astro:78` selected screens | `loading="lazy" decoding="async"`, fixed `width="1400" height="875"` | Four home-page gallery cards; **no vector/portrait dimension branch** |
| `TerminalPanel.astro:20–23` | `width="1400"`, lazy, async | CLI transcript image |
| `index.astro:54`, `404.astro:20` icons | lazy, async, 80/40px | Small decorative marks |

Observations:

- No `srcset`/`sizes` anywhere: every image is a single fixed-size file, with
  CSS `object-fit: cover` absorbing ratio differences. This keeps the build
  dependency-free but means a 1400px-wide desktop capture is downloaded by
  phones too (heaviest single asset: `calcsuite/settings.webp`, 67,768 B, though
  unreferenced; heaviest referenced: `codescope/config-doc.webp`, 65,406 B).
- Intrinsic `width`/`height` attributes are primarily there to reserve layout
  space before load; because `inlineStylesheets: 'auto'` puts the CSS in
  `<head>`, mismatches with real files (§15) rarely cause visible CLS.
- `decoding="async"` is applied to every `<img>` without exception — even the
  tiny 40px 404 icon — establishing a consistent non-blocking decode policy.

---

## 13. Cross-file dependency summary

- **BaseLayout → CSS**: imports `../styles/global.css` (line 2); adds `.js`
  (66), sets `data-ruler` (68–70) and `data-theme` (71–79), arms the reveal
  failsafe (85–90), runs the reveal observer (103–123), and updates star counts.
- **BaseLayout → head assets**: favicon.ico/svg, apple-touch-icon, manifest,
  sitemap link (58–62), og/twitter image defaults (17, 45–52).
- **ScrollRuler → BaseLayout/CSS**: reads `document.documentElement.dataset.ruler`
  set in both places (BaseLayout 70, ScrollRuler 253); its scoped CSS hides the
  ruler under 1400px (212–216) and under reduced motion (217–229). No
  corresponding rule exists in `global.css`.
- **SiteNav → CSS**: sets `data-nav-js` (SiteNav script) which unlocks
  `global.css:1249–1250`; `nav-cell`/`nav-cta` press styles at 1286–1287.
- **FamilyGrid → global.css**: reimplements the hairline grid in scoped CSS and
  adds its own 640/1024 column queries; `AppCard.astro` is the shared cell.
- **projects.ts → CSS**: `isPortraitShot` (538) drives the `media-frame--portrait`
  classes in three components; slug drives the `.app-<slug>` accent variables at
  `global.css:92–111`.
- **Components → projects.ts**: `icon`, `hero`, `shots` fields everywhere; the
  `downloads` array of `decouple-anything`/`repro-anything` feeds `GetIt.astro`;
  `terminal` array feeds `TerminalPanel.astro` for Polymath.

---

## 14. Verification evidence

- `global.css` line count: 1320.
- Full media-query list extracted from `global.css`:
  1217 max-1023, 1223 max-639, 1237 min-640, 1246 max-767, 1252 min-768,
  1263 min-1024, 1272 min-1280, plus 1303 `prefers-reduced-motion: reduce`.
- `public/` contains 8 root files + `img/og.png` + 66 files under `img/`;
  54 distinct `/img/...` paths are referenced from `src/`.
- Asset cross-check (all `/img/...` string literals in `src/**/*.{astro,ts,js,css,md,json}`
  vs files on disk): **zero missing references**, 12 unreferenced files
  (7 stale `discount-hunter` captures, 2 stale `calcsuite` captures, 3
  intentional SVG sources).
- Dimensions read directly from binary headers (PNG IHDR at bytes 16–23;
  WebP `VP8 ` frame header; ICO directory entries), not from filenames.

---

## 15. Bugs / defects / risks found (explicit)

### D1 — Stale duplicate `public/img/discount-hunter/` directory (Medium)

`public/img/discount-hunter/{appearance,detail,feed,search,settings,where-to-buy,wishlist}.webp`
(7 files, **391,004 B**) are not referenced anywhere in `src/`. The live
project uses `public/img/discounthunter/` (no hyphen), wired at
`projects.ts:191–203`; the CSS/route slug is `discount-hunter`
(`projects.ts:175`, `global.css:95,106`, `repositories.ts:5`), which is why the
duplicate directory looks authoritative. `isPortraitShot` at `projects.ts:538`
matches only the **hyphenless** path. Risk: a future maintainer "corrects" the
asset paths to match the slug, and the phone screenshots silently lose their
`media-frame--portrait` treatment and get cropped. Proposed fix: delete the
hyphenated directory (or rename it to something like `archive/` outside
`public/`) and add a comment in `projects.ts` noting that asset directory ≠
route slug.

### D2 — Two unreferenced high-resolution Calculator Suite captures (Low)

`public/img/calcsuite/search.webp` (900×2000, 49,720 B) and
`public/img/calcsuite/settings.webp` (900×2000, 67,768 B) are not in the
`shots` array at `projects.ts:154–165`. They are the only 900×2000 assets in
that directory while all referenced calcsuite shots are 720×1600, suggesting
replacement captures that were never wired in. Proposed fix: either add them
to `shots` with captions/alt text, or remove them from `public/`.

### D3 — Intrinsic `width`/`height` attributes disagree with actual files (Low)

`ProjectHero.astro:66–67` and `ShotGrid.astro:25–26` declare
`width=1400 height=875` (≈1.6) for **every** non-vector image, but the real
assets range from 720×1600 (0.45) through 1400×761 (1.84) to 1800×1115 (1.61)
and 1024×1024 (Polymath's square icon-as-hero). `index.astro:78` does the same
for all four gallery cards, and `AppCard.astro:32–33` declares 720×1600 for
landscape heroes such as `pixelforge/home.webp` (1400×875). CSS `object-fit:
cover` + `aspect-ratio` masks this in normal rendering, so there is no visible
CLS today; but if stylesheets fail or are stripped (email/AMP/preview tools),
reserved boxes have the wrong ratio. Proposed fix: store real `width`/`height`
on each `Shot` in `projects.ts` and use them in all four components, the same
way `isPortraitShot` is already centralised.

### D4 — `decouple-anything/demo.svg` declared as 16:9 but authored 2:1 (Low)

`demo.svg` has `width="1200" height="600"`; `ProjectHero.astro:9` treats it as
vector and emits `width="720" height="405"` (16:9), and the frame is
`media-frame--video` at `16 / 9` (`global.css:465–467`). `object-fit: cover`
therefore crops ~11% off each side of the terminal capture. Proposed fix: use
`media-frame` (16/10) or add a dedicated `media-frame--wide` variant with
`aspect-ratio: 2 / 1` and set the attributes to 720×360.

### D5 — Duplicate / no-op breakpoint rules (Informational)

`global.css:1269–1270` repeat 1260–1261 verbatim (footer 4 columns + brand
span); `global.css:1273` repeats 1266 (`.app-grid` 3 columns). They are
harmless but create drift risk: a future change to one copy could silently
leave the other stale. Proposed fix: remove the 1024/1280 duplicates.

### D6 — Redundant hover declarations and reduced-motion selector (Informational)

`.share-bar a:hover` is declared at both `global.css:976` and `1296` with the
same inverted colours; `.app-card__shot img { transition: none }` at 1313 is
subsumed by `.media-frame img`'s transition (463) plus the universal 0.01ms
override (1305–1309). No functional defect, but the "deduplication" at 1288
is only partial. Proposed fix: delete the earlier hover-only rule and the
specific 1313 reset if the intent is a single source of truth.

### D7 — Ruler state computed in two places with identical logic (Informational)

`BaseLayout.astro:68–70` and `ScrollRuler.astro:250–255` duplicate the
`(pointer: fine) and (hover: hover) and (min-width: 1400px)` + reduced-motion
gate. Both currently agree, and the CSS hide query at 1399px
(`ScrollRuler.astro:212–216`) is one pixel below the JS threshold, so there is
no visible gap; but the duplication is a maintenance hazard. Proposed fix:
export a single helper (or let ScrollRuler be the sole owner and keep the
pre-paint inline snippet as a minimal "off/on" hint).

### D8 — PWA icons lack a `maskable` purpose (Low)

All three entries in `site.webmanifest` use `"purpose": "any"`. Android
adaptive launchers that apply a circular/squircle mask may crop the square icons
with their edge-to-edge white/dark backgrounds. Proposed fix: add a 512×512
`icon-512-maskable.png` with safe-area padding and a `maskable` entry.

### No functional bugs found in the assigned CSS itself

Specifically verified: the reveal hidden state is always paired with a `.js`
guard and a 2500 ms failsafe (`BaseLayout.astro:85–90`) plus a no-IO branch
(121–122); the no-JS nav fallback at `global.css:1249–1250` is keyed to
`data-nav-js` actually set by `SiteNav.astro`; the `nth-child(odd)` full-width
fix at 1225 matches the five children emitted at `ProjectHero.astro:44–48`;
every media query uses complementary down/up breakpoints (639/640, 767/768,
1023/1024) so no contradictions arise; every hover state that matters has a
`:focus-visible` twin; and the reduced-motion block covers all motion declared
in this half of the stylesheet. Zero missing `/img/...` references were found
— the asset risks above are stale/unwired files, not broken links.

