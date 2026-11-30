<!-- Architecture deep dive. Code is the source of truth; verify line numbers against src/styles/global.css. -->
# 14 — Global CSS: foundations and component rules

**File:** **src/styles/global.css** (1,320 lines total). This note covers the foundations/components half: **lines 1–960 in depth** (fonts, tokens, reset, typography, controls, media frames, navigation, hero, cards, project hero) plus the immediately following foundational component blocks **lines 961–1202** (feature/shot/terminal/get-it/about/final/footer), because the assignment names them explicitly. The responsive media-query block (1217–1283), the keyboard-parity block (1285–1301) and the reduced-motion block (1303–1320) are cited where they explain a foundation but are otherwise left to the companion responsive/interaction note.

**Method:** every claim below was read from the file itself. Cross-checks were performed against **src/components/**, **src/pages/**, **src/layouts/BaseLayout.astro**, **src/data/projects.ts** and the shipped **dist/_astro/_slug_.CKL0MQdn.css** plus **dist/apps/ironpulse/index.html**. Where documentation might drift, the code wins.

---

## 1. File purpose and top-level structure (lines 1–6)

The banner (1–6) states the design thesis: an original portfolio styled like a **precision-instrument catalogue** — **paper/ink themes, hairline rules, mono HUD labels, hard edges, square cards**, static and dependency-free with no runtime third-party requests. That thesis explains almost every decision documented below: no shadows except icon drop-shadows, no radii, 1px rules everywhere, and uppercase mono micro-labels.

Top-level order:

| Lines | Block |
|---|---|
| 1–6 | Banner comment |
| 8–43 | Four **@font-face** declarations |
| 45–72 | Light **:root** tokens |
| 74–90 | Dark **:root[data-theme='dark']** overrides |
| 92–112 | Per-project **.app-*** identity tokens |
| 114–178 | Reset/base |
| 180–241 | Typography utilities |
| 243–371 | Controls |
| 373–471 | Layout rails, ticks, media frames |
| 473–604 | Navigation |
| 606–752 | Hero and galaxy |
| 754–906 | Icon grid and app cards |
| 908–979 | Project hero and share bar |
| 981–1075 | Feature/shot/terminal foundations |
| 1077–1131 | Get-it foundations |
| 1133–1151 | About foundations |
| 1153–1202 | Final CTA and footer foundations |
| 1204–1320 | Progressive enhancement, media queries, keyboard parity, reduced motion |

### 1.1 Font loading (8–43)

Four faces, all **font-display: swap**:

- **Archivo latin** (8–15): **font-weight: 100 900**, **font-stretch: 62% 125%**, src **../assets/fonts/archivo-latin.woff2**.
- **Archivo latin-ext** (16–26): same axes, same family, with a **unicode-range** covering U+0100–02BA, U+02BD–02C5, U+02C7–02CC, U+02CE–02D7, U+02DD–02FF, U+0304, U+0308, U+0329, U+1D00–1DBF, U+1E00–1E9F, U+1EF2–1EFF, U+2020, U+20A0–20AB, U+20AC, U+20C0, U+2113, U+2C60–2C7F, U+A720–A7FF. The browser therefore only downloads the ext file for those code points.
- **JetBrains Mono latin** (27–32): **font-weight: 300 700**.
- **JetBrains Mono latin-ext** (34–43): same range + the same unicode-range list.

Verification: the shipped WOFF2 headers were parsed and both latin files contain **fvar** and **gvar** tables (plus **avar**), i.e. they are genuine variable fonts. The declared weight ranges are therefore legitimate and **font-stretch: 118%** (used by **.font-display**, headings and the ruler letters) and **125%** (nav logo, hero wordmark) are inside Archivo's declared 62%–125% axis. JetBrains Mono is never given a font-stretch value, so its lack of a stretch axis declaration is harmless.

---

## 2. Design tokens (45–90)

### 2.1 Light theme (45–72)

**color-scheme: light** (46) so UA controls/scrollbars match.

| Token | Value | Line | Consumers / notes |
|---|---|---|---|
| **--bg** | **#f2f1ee** | 47 | warm paper; body background (129), card fills, nav scrim, gallery cells |
| **--bg-raised** | **#faf9f7** | 48 | near-white paper; **unused inside global.css**; consumed by **src/pages/404.astro:55** (**.notfound-list a:hover**) |
| **--bg-sunken** | **#e9e8e4** | 49 | recessed paper; badges (321), media-frame background (456), terminal (1055), hover fills for nav/links |
| **--ink** | **#101014** | 50 | body text (130), terminal pre (1069) |
| **--ink-strong** | **#000000** | 51 | headings (202), nav logo (503), wordmark (696), card names (867) |
| **--muted** | **rgba(16,16,20,0.62)** | 52 | secondary text; the workhorse of the system (18 **var()** uses) |
| **--faint** | **rgba(16,16,20,0.6)** | 53 | tertiary text; almost identical to muted in light |
| **--line** | **rgba(16,16,20,0.16)** | 54 | all hairlines and grid gaps (30 uses — the most-used token) |
| **--line-strong** | **rgba(16,16,20,0.4)** | 55 | tick crosshairs (411), hero-link underline (746), footer hover underline (1301) |
| **--btn-line** | **rgba(16,16,20,0.5)** | 56 | the single border of **.btn--secondary** (293) |
| **--accent** | **#2d81ff** | 57 | fills/lines: **.about-method** border (1149), **.tab-chip** fallback fill (365), **.badge--accent** mix (331), star hover border (355) |
| **--accent-ink** | **#1659c4** | 58 | darker blue for **text** and focus rings: selection (161), focus-visible (165), **.text-accent** (232), link hovers |
| **--invert-bg** | **#101014** | 59 | inverted surface = deep ink |
| **--invert-fg** | **#f2f1ee** | 60 | text on the inverted surface = paper |
| **--danger** | **#b3261e** | 61 | **defined but never referenced anywhere in src/** — dead token (see findings) |
| **--font-display** | **Archivo**, system-ui, sans-serif | 63 | headings, logo, wordmark, ruler letters |
| **--font-body** | system-ui, -apple-system, **Segoe UI**, Roboto, Helvetica, Arial, sans-serif | 64 | body (131) — deliberately **not** a bundled face; only display/mono are self-hosted |
| **--font-mono** | **JetBrains Mono**, ui-monospace, SFMono-Regular, Consolas, monospace | 65 | HUD labels, buttons, badges, chips, terminal, share bar |
| **--font-serif** | Georgia, Times New Roman, serif | 66 | only **.font-serif** (188–192) — italic editorial emphasis inside display headings |
| **--nav-h** | **3rem** | 68 | = 48px at default root size; sticky nav height, scroll-padding (125), hero min-height (616), mobile panel max-height (566) |
| **--page** | **80rem** | 69 | = 1280px; **.page** (376), **.nav-inner** (489), ruler positioning in ScrollRuler.astro |
| **--gutter** | **1.5rem** | 70 | base inline padding; overridden to **1.25rem** below 640px (1224) and **2rem** from 640px (1238) |
| **--ease** | **cubic-bezier(0.16, 1, 0.3, 1)** | 71 | the signature decelerating easing used by 27 transitions/animations |

### 2.2 Dark theme overrides (74–90)

**color-scheme: dark** (75). Only changed values are redeclared; fonts, **--nav-h**, **--page**, **--gutter** and **--ease** are inherited from **:root**.

| Token | Dark value | Line | Delta from light |
|---|---|---|---|
| **--bg** | **#121316** | 76 | near-black blue-grey "night paper" rather than #000 |
| **--bg-raised** | **#1a1b1f** | 77 | one step up from --bg |
| **--bg-sunken** | **#060607** | 78 | almost-black recess |
| **--ink** | **#f2f1ee** | 79 | the light paper becomes the dark ink |
| **--ink-strong** | **#ffffff** | 80 | pure white for headings/wordmark (contrast against #121316) |
| **--muted** | **rgba(242,241,238,0.62)** | 81 | same 0.62 alpha as light |
| **--faint** | **rgba(242,241,238,0.52)** | 82 | deliberately **lower** than light's 0.6, so tertiary text recedes further on dark |
| **--line** | **rgba(242,241,238,0.15)** | 83 | slightly lower alpha than light's 0.16 to avoid glowing hairlines |
| **--line-strong** | **rgba(242,241,238,0.4)** | 84 | same alpha as light |
| **--btn-line** | **rgba(242,241,238,0.5)** | 85 | same alpha as light |
| **--accent-ink** | **#74aaff** | 86 | **lightened** from #1659c4 to #74aaff: dark blue text would fail contrast on #121316. **--accent is intentionally NOT overridden** and stays #2d81ff for fills/lines. |
| **--invert-bg** | **#f2f1ee** | 87 | flips to **paper** |
| **--invert-fg** | **#101014** | 88 | flips to **ink** |
| **--danger** | **#ff6259** | 89 | bright red counterpart; also unused |

#### Why dark **--invert-bg** is paper, not pure white (line 87)

The inversion pair (59–60 vs 87–88) is the mechanical device behind every "primary" surface: **.btn--primary** (266–269), **.nav-cta** (552–560), **.btn--secondary:hover/:focus-visible** (295–300), **.btn--ghost:hover/:focus-visible** (306–310), and **.share-bar a:hover** (976–979, 1296–1297). In light mode these become a dark ink slab with paper text; in dark mode they must become the *opposite sheet of the same catalogue*. Using **#f2f1ee** — exactly the light theme's **--bg** — keeps that sheet warm and identical in tone to the paper the site already established. Pure **#ffffff** is cooler, harsher and would introduce a tone that exists nowhere else in the palette (the dark theme's **--ink-strong** is the only #ffffff, reserved for display type). It also preserves the same ink-on-paper contrast relationship for **--invert-fg: #101014** that light mode gets from **--ink: #101014** on **--bg: #f2f1ee**. In short: the palette is a closed paper/ink system with two orientations, not a light/dark pair plus a white button.

---

## 3. Project identity tokens (92–112)

Comment (92) states light values live here and dark values are overridden below. Each project gets a two-token custom-property pair; consumers always use the fallback form **var(--app, var(--accent))** / **var(--app-ink, var(--accent-ink))** so unscoped elements degrade to the site accent.

Light identities (93–101):

| Class | Line | **--app** (fill) | **--app-ink** (text on paper) |
|---|---|---|---|
| **.app-ironpulse** | 93 | **#5fe08c** | **#04140a** |
| **.app-calcsuite** | 94 | **#2fd39a** | **#022018** |
| **.app-discount-hunter** | 95 | **#b490ff** | **#120626** |
| **.app-codescope** | 96 | **#3ad7de** | **#02201f** |
| **.app-pixelforge** | 97 | **#8b5cf6** | **#312e81** |
| **.app-androidforge** | 98 | **#22c55e** | **#052e16** |
| **.app-decouple-anything** | 99 | **#2d81ff** | **#1659c4** |
| **.app-repro-anything** | 100 | **#e11d74** | **#500724** |
| **.app-polymath** | 101 | **#f59e0b** | **#451a03** |

Dark contrast-safe ink overrides (104–112), under the selector **:root[data-theme='dark'] .app-***:

| Class | Line | dark **--app-ink** |
|---|---|---|
| **.app-ironpulse** | 104 | **#7cf0a0** |
| **.app-calcsuite** | 105 | **#5ee7b6** |
| **.app-discount-hunter** | 106 | **#cfafff** |
| **.app-codescope** | 107 | **#6ee7f0** |
| **.app-pixelforge** | 108 | **#b9a5ff** |
| **.app-androidforge** | 109 | **#4ade80** |
| **.app-decouple-anything** | 110 | **#74aaff** |
| **.app-repro-anything** | 111 | **#ff8ac4** |
| **.app-polymath** | 112 | **#fbbf24** |

Key behaviours:

- **--app is not overridden for dark.** The bright fill is intentionally reused for the **.app-card::before** 2px top rule (820), **.tab-chip** background (365), **.badge--accent** border mix (331), star hover border (355) and the fallback fill in **.icon-tile**-adjacent contexts. Only the **text-on-paper** partner is lightened; a saturated fill already works against a near-black ground.
- **Scope is supplied by markup, not by these files.** **.app-card** carries **app-card app-*slug*** (**src/components/AppCard.astro:18**), icon tiles carry **icon-tile app-*slug*** (**src/pages/index.astro:53**), and every project detail page wraps its whole content in **div class="app-*slug*"** (**src/pages/apps/[slug].astro:27**). Consequently **.project-hero__title em** (931–934), **.tab-chip**, **.badge--accent**, **StarCount** and **GetIt** check marks all inherit the correct identity on detail pages.
- All nine slugs in **src/data/projects.ts** (ironpulse, calcsuite, discount-hunter, codescope, pixelforge, androidforge, decouple-anything, repro-anything, polymath) have a matching CSS class — verified programmatically, no missing or extra identity.
- **Dual source of truth risk:** **projects.ts** also stores **accent** and **accentInk** per project (visible on the IronPulse entry), but no component consumes them; the CSS classes above are authoritative. Editing one source silently leaves the other stale (see findings).

---

## 4. Reset and base (114–178)

- **114–119:** universal selector plus **::before**/**::after** get **box-sizing: border-box** (117) and **border-radius: 0 !important** (118). The **!important** is deliberate: it guarantees the "hard edges, square cards" thesis even against component styles or UA form-control radii. It is the reason no radius appears anywhere in the system, including buttons, badges, terminal frames and the burger button. Consequence: any future rounded element must also use **!important** to win.
- **120–122:** `* { margin: 0; }` collapses UA margins; all spacing is thereafter explicit via the layout classes (**.section-body** 386–389, **.page-pad** 379–381, etc.).
- **123–126:** **html** gets **scroll-behavior: smooth** (124) and **scroll-padding-top: calc(var(--nav-h) + 1rem)** (125) = 64px, so anchor jumps (for example **#get-it**) are not hidden under the 48px sticky nav. **prefers-reduced-motion** replaces smooth with auto at 1304.
- **127–137:** **body** gets **min-height: 100svh** (128), the paper/ink background and text (129–130), **--font-body** (131), **font-size: 1rem** (132), **line-height: 1.6** (133), **overflow-x: clip** (134), **-webkit-font-smoothing: antialiased** (135) and **text-rendering: optimizeLegibility** (136). **clip** matters: unlike **hidden**, it does not turn body into a scroll container, so the sticky nav (474–477) keeps working while horizontal overflow from the galaxy/media frames is still cut off.
- **138–143:** **img, svg, video** are block-level with **max-width: 100%** — the base that makes every media frame and icon responsive. **.galaxy__upright img** explicitly opts out with **max-width: none** (667).
- **144–147:** anchors inherit colour and lose underline; underlines are reintroduced selectively (**.hero-link** 745–747, footer hover 1301).
- **148–154:** button reset — **font: inherit**, **color: inherit**, **background: none**, **border: 0**, **cursor: pointer**. Components add back only what they need (**.btn--secondary** border at 293, **.nav-cell** left rule at 543).
- **155–159:** **ul, ol** lose list markers and padding; list spacing is rebuilt where used (**.footer-cell ul** 1180–1185, **.getit__checks** 1097–1104).
- **160–163:** **::selection** uses **--accent-ink** on **--bg**: light gives dark-blue selection with paper text; dark gives light-blue selection with dark text.
- **164–167:** global **:focus-visible** outline, **2px solid var(--accent-ink)** with **outline-offset: 2px**. This is the single keyboard-focus contract; component overrides are rare (mobile links at 601–604 use **outline-offset: -2px** so the ring is not clipped by the full-width row).
- **168–178:** **.sr-only** is the standard visually-hidden pattern (1px box, **clip: rect(0,0,0,0)**, nowrap, zero border). Used by the skip link in **BaseLayout.astro** for keyboard users.

---
## 5. Typography (180–241)

- **.font-display** (181–187): **--font-display** with **font-weight: 620**, **font-stretch: 118%**, **letter-spacing: -0.035em**, **line-height: 1.02**. The tight tracking and expanded width are the catalogue-headline look; both axes exist in Archivo (see 1.1).
- **.font-serif** (188–192): Georgia italic, weight 400. Used as a small italic contrast inside display headings (FinalCta.astro, index.astro, [slug].astro) — never as a body face.
- **h1–h4** (193–203): share the display face/tight metrics and **color: var(--ink-strong)**. Sizes: **h1 clamp(2.25rem, 5vw, 4.5rem)** (204–206), **h2 clamp(2rem, 4.2vw, 3.75rem)** (207–209), **h3 clamp(1.25rem, 2vw, 1.75rem)** with looser **-0.02em** and **1.15** line-height (210–214). Several components locally override these sizes (**.hero-copy h1** 723–725, **.project-hero__title** 925–930, **.getit__main/side h3** 1088–1091, **.final-cta h2** 1158–1162).
- **p** (215–217): **text-wrap: pretty** — a progressive enhancement that avoids orphans where supported and is ignored elsewhere.
- **.hud-label** (218–224): the signature micro-label — **--font-mono**, **0.6875rem** (11px), weight 500, **letter-spacing: 0.15em**, **text-transform: uppercase**. Almost every small label in the site combines this class with a colour utility.
- **.text-muted** (225–227) maps to **--muted**; **.text-faint** (228–230) to **--faint**; **.text-accent** (231–233) to **--accent-ink**.
- **234–235:** **.about-cell p.text-accent, .getit__main p.text-accent { color: var(--accent-ink); }** — **this is a load-bearing specificity fix, not a duplicate of 231–233.** **.about-cell p** (1141–1144) and **.getit__main p** (1092–1096) both set **color: var(--muted)** with specificity (0,1,1), which beats bare **.text-accent** (0,1,0) regardless of source order. The compound selector (0,2,1) restores the accent for the "Who I am" / "How it fits together" labels (index.astro:95,101) and the "Get it" label (GetIt.astro:44). Both halves are used; do not delete this rule as redundant.
- **.lede** (236–241): **clamp(1rem, 1.4vw, 1.125rem)**, **line-height: 1.7**, **--muted**, **max-width: 42rem** (reading measure). Used in the hero, project hero and final CTA; some containers override max-width (**.final-cta p** 1163–1166 to 36rem).

---

## 6. Controls (243–371)

### 6.1 Buttons

- **.btn** (244–260): **inline-flex**, **flex: none**, centred, **gap: 0.5rem**, **width: fit-content**, **min-height: 3rem** (48px tap target), padding **0.75rem 1.5rem**, mono 11px/700, **letter-spacing: 0.12em**, uppercase, **white-space: nowrap**. Transition (259) is deliberately mixed: **opacity 150ms ease**, **background-color / color / border-color 120ms linear**, **transform 120ms var(--ease)**. Contrast with the global **--ease** used elsewhere: linear colour fades avoid a "springy" colour shift.
- **.btn svg** (261–265): 1rem square, **flex: none**.
- **.btn--primary** (266–269): **background: var(--invert-bg)**, **color: var(--invert-fg)** — the inversion pair discussed in 2.2. Hover drops opacity to 0.8 (270–272); **:focus-visible** explicitly restores opacity 1 (273–275) so keyboard users do not get the dimmed hover appearance.
- **Disabled cluster** (276–283): **.btn:disabled**, **.btn[aria-disabled='true']**, **.nav-cta[aria-disabled='true']** and **button:disabled** all get **opacity: 0.5**, **cursor: not-allowed**, **pointer-events: none**. The **aria-disabled** variant exists because several "buttons" are anchors, which cannot use the native **disabled** attribute. **pointer-events: none** is the actual click guard; opacity/cursor are presentation. See finding F1 for the dead rule this creates.
- **.btn--secondary:disabled:hover** (284–286): attempts to restore **border-color: var(--line)** on hover of a disabled secondary button — unreachable because of **pointer-events: none** at 282.
- **.btn:active** (287–289): **transform: translateY(1px)** — the restrained press feedback; neutralised under reduced motion at 1314.
- **.btn--secondary** (290–300): paper background, **--ink** text, **1px solid var(--btn-line)**; hover/focus invert to the primary surface and set **border-color: transparent** (295–300) so the border does not leave a ghost outline when the background flips.
- **.btn--ghost** (301–310): smaller padding/min-height (0.5rem 0.75rem / 2.25rem), **--muted** text, same inversion on hover/focus. **Currently no markup uses this variant** (verified across all **.astro** files) — it is a documented extension point, not an active control.
- **.btn--wide** (311–313): **width: 100%**. Used by the mobile CTA (SiteNav.astro) and the Get-It primary/secondary buttons.

### 6.2 Badges and stars

- **.badge** (314–328): inline-flex, tiny gap, **fit-content** width, **0.1rem 0.4rem** padding, **1px solid var(--line)**, **background: var(--bg-sunken)**, mono 0.625rem/500, 0.1em tracking, uppercase, **--muted** text. At 639px and below the font drops to **0.59375rem** (1235).
- **.badge--accent** (329–332): **color: var(--app-ink, var(--accent-ink))** and **border-color: color-mix(in srgb, var(--app, var(--accent)) 40%, transparent)**. **color-mix** gives a soft tinted border instead of a heavy coloured one; the fallback keeps it working where project tokens are absent. Used for licence class chips (AppCard.astro:50, ProjectHero.astro).
- **.stars** (333–341): attached in markup together with **.badge** (**StarCount.astro**: **class="badge stars"**), so it inherits the badge's sunken fill and border while overriding **gap** to 0.3rem (later rule wins at equal specificity). It transitions border-color and colour with **--ease** (338), uses **white-space: nowrap** and **font-variant-numeric: tabular-nums**.
- **.stars svg** (342–347): 0.72rem star, coloured with the project ink fallback.
- **.stars__value** (348–352): **display: inline-block**, **min-width: 3ch**, right-aligned. The reserved width stops layout shift when the live GitHub refresh in **BaseLayout.astro** swaps **–**, **1.3k** and plain integers, and when the star count changes.
- **a.stars:hover / :focus-visible** (353–357): only interactive star links get a project-coloured border and text; the non-interactive **span** variant used inside cards stays static.
- **.tab-chip** (358–371): the numbered project tab — 1.7rem min-width, 1.5rem height, **background: var(--app, var(--accent))**, **color: #000**, mono 11px/700. Black (366) is the only hard-coded foreground in this block and is safe because every **--app** fill is bright; **--app-ink** would be wrong here because the chip paints the *fill*, not paper.

---

## 7. Layout rails, ticks and media frames (373–471)

- **.page** (374–378): centred column, **max-width: var(--page)** (1280px), **border-inline: 1px solid var(--line)** — the two vertical catalogue rails.
- **.page-pad** (379–381): inline **--gutter**; used inside sticky eyebrows in SectionFrame.astro.
- **.section** (382–385): **position: relative** plus top hairline; the positioning context for the corner ticks.
- **.section-body** (386–389): vertical fluid padding **clamp(3.5rem, 7vw, 6rem)** plus inline **--gutter**.
- **.section-head** (390–400): flex, aligned to baseline, wrapping; used for the "More from the catalogue" heading.
- **Tick system (401–443):** **.tick** is an 11×11 pointer-events-none absolute crosshair. **::before** is the vertical 1px line at **left: 5px** (413–418); **::after** is the horizontal 1px line at **top: 5px** (419–424); both use **--line-strong** (411). **.tick-half::before { top: 5px }** (425–427) shortens the vertical stroke so it is a half-cross, used by SectionFrame's top corners. Corner placements (428–443): **--tl** top −5 / left −6; **--tr** top −5 / right −5; **--bl** bottom −6 / left −6; **--br** bottom −6 / right −5 — the 1px asymmetry centres the 11px cross on the exact corner. Below 1024px the horizontal offsets are zeroed (1220–1221); at 1024px and above they are reinstated at 6px (1264–1265). **.shot-figure__frame .tick** is dimmed to 0.6 (1021–1023).
- **.grid-hairline** (444–452): prototype hairline grid — 1px gaps over a **--line** ground with **> *** repainting **--bg**. **No markup uses it**; the same idea is implemented independently by **.app-grid** (799–805), **FamilyGrid.astro** and **.footer-grid** (1170–1174). Documented here as the canonical explanation of the hairline technique.
- **Media frames (453–471):** **.media-frame** is a relative, **overflow: hidden** box with **--bg-sunken** placeholder and default **aspect-ratio: 16/10** (453–458). Its img fills 100%/100% with **object-fit: cover** and a **500ms var(--ease)** transform transition (459–464) used by the shot hover zoom (1288–1289). Variants: **--video → 16/9** (465–467), **--portrait → 9/20** (468–470). The compound override **.app-card__shot.media-frame--portrait → 4/5** (471) wins by specificity (0,2,0 vs 0,1,0) so a tall portrait screenshot does not produce an impossibly tall catalogue card; full-size gallery portraits keep the dramatic 9/20. **object-position is not customised anywhere** — cropping is always the object-fit default (centre), which is why the portrait card crop can clip edges (noted as a risk).

---

## 8. Navigation (473–604, plus 1246–1262)

- **.site-nav** (474–483): **position: sticky; top: 0; z-index: 50**, full width, **min-height: var(--nav-h)**, bottom hairline, **background: color-mix(in srgb, var(--bg) 95%, transparent)** and **backdrop-filter: blur(12px)**. The near-opaque paper plus blur keeps type legible over scrolled content while letting a hint of the page through — a catalogue "glass instrument" panel. z-index 50 places it above the sticky section eyebrow (z-index 30 in SectionFrame.astro) and above the mobile panel's 49.
- **.nav-inner** (484–492): flex, **align-items: stretch**, space-between, same min-height and max-width as the page, inline rails. Stretch is important: it lets the bordered cells (logo, links, CTA, toggle) run the full nav height so their **border-left** rules read as instrument divisions.
- **.nav-logo** (493–508): flex, 0.5rem gap, **padding-inline: 1rem**, right hairline, display face with **font-weight: 750** and **font-stretch: 125%** (the widest Archivo axis), **letter-spacing: -0.04em**, **--ink-strong**; SVG mark sized 1.1rem. The footer reuses this class with inline overrides (SiteFooter.astro: `padding-inline:0;border:0`).
- **.nav-links** (509–512): **display: none** by default; turned into **flex** only at 768px and above (1253). Small screens therefore never render a cramped desktop link row.
- **.nav-link** (513–519): flex/centred, **padding: 0 0.85rem**, **--muted**, left hairline. The highlight is painted on the inner **span** (520–522) — the span holding **.hud-label** in SiteNav.astro — so the pill hugs the word, not the whole grid cell. **.nav-link:hover span, :focus-visible span, [aria-current='page'] span** (524–529) all share **background: var(--bg-sunken)** and **color: var(--ink-strong)**, so hover, keyboard and active states are visually identical except for the extra underline below.
- **Active-state specificity (530–532):** **.nav-link[aria-current='page'] span { box-shadow: inset 0 -2px 0 var(--accent-ink); }**. The attribute selector gives the active link (0,2,1) the same weight as **:hover** (524) but, being later in source order, its **box-shadow** survives when the active link is also hovered/focused. SiteNav.astro sets **aria-current="page"** from **Astro.url.pathname** (home → exact match, **/apps/** → prefix match), so the active state is server-rendered and correct without JS.
- **.nav-right** (533–537): flex, **margin-left: auto** — pushes the utility cells to the right edge of the stretched row.
- **.nav-cell** (538–551): 3rem square utility cell (GitHub link, theme toggle, mobile burger), centred, left hairline, **--muted**, transition of background/colour/opacity **120ms var(--ease)**; hover/focus invert to sunken paper and strong ink (547–550). **:active** adds **opacity: 0.7** at 1286. The 3rem (48px) width satisfies tap-target guidance; the burger itself is only 16px wide but is centred in this 48px cell — the "mobile button sizing" arrangement.
- **.nav-cta** (552–563): hidden until 768px (1254); 1.25rem inline padding, left hairline, inverted surface, **opacity: 0.8** hover, **opacity: 0.7 + translateY(1px)** active (1287). It also appears in the disabled cluster (278) via **aria-disabled**.
- **Mobile panel (564–604):** **.mobile-nav** is a full-width dropdown with a top hairline, **max-height: calc(100svh - var(--nav-h))**, vertical scroll, horizontal clip, opaque **--bg**, initial **opacity: 0** and **translateY(-6px)**, with a **220ms var(--ease)** opacity/transform transition (564–573). **.mobile-nav[data-open='true']** (574–577) resets opacity/transform. The 220ms duration is mirrored by the JS close timer in SiteNav.astro, which sets **hidden** only after the fade completes (or immediately under reduced motion).
- **Overlay behaviour:** the panel is not a modal. At 767px and below (1247) it becomes **position: absolute; top: 100%; inset-inline: 0; z-index: 49**; the containing block is the positioned **.site-nav** (sticky counts as positioned), so it hangs directly below the header and overlays page content. There is no dimming backdrop and no focus trap; the JS sets **panel.inert** while closed and closes on link click, Escape, desktop breakpoint change and **pageshow**.
- **Mobile link rows (578–596):** **.mobile-nav a:not(.btn)** gives each non-CTA link a full-width, **min-height: 48px** flex row with bottom hairline and **--gutter** padding; hover/focus/active invert the fill; active adds **box-shadow: inset 2px 0 0 var(--accent-ink)** (594–596), the vertical analogue of the desktop underline. **The `display: block` at 579 is immediately replaced by `display: flex` at 582** (see finding F2). The **:not(.btn)** guard is essential: the CTA is an anchor too, and without the guard it would inherit the 48px bordered-row treatment.
- **Mobile CTA sizing (597–600):** **.mobile-nav .btn { width: calc(100% - 2 * var(--gutter)); margin: 1rem var(--gutter); }** — specificity (0,2,0) beats both **.btn { width: fit-content }** (250) and **.btn--wide { width: 100% }** (311), preventing the wide CTA plus its side margins from overflowing the panel. This is the second specificity fix in the nav.
- **Mobile focus ring (601–604):** **outline-offset: -2px** keeps the global 2px focus outline inside the full-bleed row instead of being clipped by the panel's **overflow-x: hidden** (568).
- **No-JS fallback (1248–1250):** the comment says it plainly — keep the panel usable rather than stranding navigation. **html:not([data-nav-js]) .nav-toggle { display: none; }** hides a burger that would do nothing, and **html:not([data-nav-js]) .mobile-nav[hidden] { display: block; opacity: 1; transform: none; }** overrides the UA **hidden** rule (author origin with specificity (0,3,1)) so all links stay visible when the menu module never runs. **data-nav-js** is set by the nav module in SiteNav.astro only after it finds toggle and panel. See finding F5 for the pre-hydration flash risk.
- **Desktop switch (1252–1262):** at 768px and above the link row and CTA display as flex, the burger and mobile panel are hidden, the icon grid widens (**1.25rem 2rem** gaps, 6rem tiles, 5rem images) and the footer becomes four columns with a full-width brand cell.

---

## 9. Hero (606–752)

- **.hero** (607–610): relative with **overflow: hidden** — the clip that contains the galaxy's overflowing icons without creating a scroll container. It carries **data-ruler-label="JuggyBob"** in index.astro.
- **.hero-inner** (611–619): grid, vertically centred, horizontally centred, **min-height: calc(100svh - var(--nav-h))** (full first screen minus sticky nav), fluid vertical padding **clamp(5rem, 12vw, 8rem)** top / **clamp(4rem, 8vw, 6rem)** bottom, inline **--gutter**, centred text. At 1280px and above the min-height is capped at **56rem** (1282) so ultra-tall monitors do not get an oversized hero.
- **Galaxy (620–685):** comment (620–621) describes it as an ArtCraft-inspired icon galaxy — icons are born behind the wordmark, spiral outward along dephased arms, stay upright, then wrap beyond the viewport. **.galaxy** (622–628) is an absolutely positioned, pointer-events-none, z-index 0 layer. **.galaxy__scrim** (629–634) is a radial paper wash at **inset: -20% -30%**, z-index 2 inside the galaxy, built from **color-mix(in srgb, var(--bg) 96% … 88% … transparent)** so icons fade out near the wordmark. **.galaxy__rig** (635–641) defines **--far: -75vmax** (overridden to **-60vmax** below 640px at 1228) and a radial **mask-image** (with **-webkit-** twin) that hides icons in the central ellipse; below 1024px it switches to a vertical linear mask (1218). **.galaxy__arm** (642–649) is a zero-size pivot rotated by **calc(var(--arm) * 60deg)** — six arms from Orbit.astro. **.galaxy__travel** (650–656) runs **galaxy-spiral 105s linear infinite** with **animation-delay: var(--delay)** (negative delays pre-advance each icon). **.galaxy__upright** (657–663) counter-rotates with **galaxy-upright 105s linear infinite** so icons stay readable; its img (664–670) is 4.5rem (5rem at 640px and above, 2.75rem at 639px and below), **max-width: none**, **object-fit: contain**, with a soft drop-shadow. Keyframes: **galaxy-spiral** (671–683) moves rotate(0) to rotate(360deg) with translateY(0) to translateY(var(--far)) and scale 0.35 to 1, fading in via blur(8px) to 0 at 14% and opacity 0 to 1 at 15%; **galaxy-upright** (684–686) simply rotates −360deg. Below 640px arms 4–6 are hidden (1227) and icon opacity drops to 0.6 below 1024px (1219). Under reduced motion the whole galaxy is **display: none** (1312).
- **Wordmark (687–716):** **.hero-wordmark** is z-index 2 (above the galaxy scrim), display face at **font-weight: 750**, **font-stretch: 125%**, **font-size: clamp(2.4rem, 8.5vw, 8.5rem)**, **line-height: 0.9**, **letter-spacing: -0.075em**, **--ink-strong**, **white-space: nowrap** (relaxed to **normal** at 639px and below, 1226). index.astro renders **JUGGYBOB** as eight **.hero-wordmark__letter** spans with an inline **--i** index, inside a **role="img"** with **aria-label="JuggyBob"** and **aria-hidden** letters — announced once, animated individually. **.hero-wordmark__letter** (699–704) is inline-block with **animation: wordmark-materialise 900ms cubic-bezier(0.16,1,0.3,1) backwards**, **animation-delay: calc(180ms + var(--i) * 95ms)** (95ms stagger) and **will-change: transform, opacity, clip-path**. **@keyframes wordmark-materialise** (705–716) wipes each letter in with **clip-path: inset(0 100% 0 0) → inset(0 0 0 0)** plus a slight **translateX(-0.35em) scaleY(1.08)** to identity; the `backwards` fill keeps pre-delay letters in the hidden state. Reduced motion disables the animation entirely and forces opacity 1 / no clip (1311).
- **Supporting hero text (717–752):** **.hero-copy** (717–722) is z-index 2, **margin-top: 2rem**, **max-width: 38rem**; its h1 is reduced to **clamp(1.85rem, 4vw, 3rem)** (723–725). **.hero-actions** (726–733) is a centred vertical flex column with 0.75rem gaps, becoming a wrapping row at 640px and above (1242). **.hero-meta** (734–741) is a wrapping centred row with **gap: 1rem 1.5rem**, **--faint** text. **.hero-link** (742–748) uses an explicit underline with **text-decoration-color: var(--line-strong)** and **text-underline-offset: 4px**; hover/focus change to **--ink-strong** and currentColor underline (749–752, mirrored with :focus-visible at 1298–1299).

---
## 10. Icon grid and app cards (754–906)

- **.icon-grid** (755–761): 3-column grid, centred items, **gap: 1rem 0.75rem**, **margin-top: 2.5rem**; at 768px and above gaps grow to **1.25rem 2rem** (1257), at 1280px and above it becomes a fixed **20rem** sidebar with **margin-top: 0** (1281) beside the intro copy (**.apps-intro** 1274–1279).
- **.icon-tile** (762–771): flex column, centred, **max-width: 6rem**, **min-width: 0**, **--muted**. Its img (772–778) is 3.5rem (5rem at 768px and above, 1259), contained, drop-shadowed, with a 300ms **--ease** transform. Label span (779–787) is mono 11px, 0.1em tracking, centred, **overflow-wrap: anywhere** so long project names cannot blow out the tile. Hover/focus lift the image and tint the label with **--app-ink** (788–795); active halves the lift (796–798). Each tile carries **app-*slug*** (index.astro:53), so the tint is per-project.
- **.app-grid** (799–805): 1px-gap grid over **--line** with **border-block** hairlines. **.app-grid > * { background: var(--bg); }** (805) repaints each direct child so the only visible ground is the 1px gaps — the hairline technique. **Why the child selector exists:** **.app-card** already declares its own background (811), but the generic rule guarantees the hairline even if a wrapper/slot child is substituted later, and keeps the pattern parallel with **.grid-hairline > *** (450) and **.footer-cell** (1175). Columns: 1 by default, 2 at 640px and above (1239), 3 at 1024px and above (1266) and again at 1280px and above (1273).
- **.app-card** (806–814): relative flex column, **min-width: 0**, **--bg**, **padding: 1.5rem**, **background-color 150ms ease** transition. The card is the anchor itself (AppCard.astro), so hover/focus are native.
- **.app-card::before** (815–824): a 2px project-coloured rule across the card top, initially **transform: scaleX(0)** from the left, animating to 1 on hover/focus (826–827) with **300ms var(--ease)** — the restrained "instrument lights up" effect. **.app-card:focus-visible { z-index: 1 }** (825) raises the focused card above its neighbours so the global 2px outline with 2px offset is not overlapped by adjacent card backgrounds.
- **Hover/focus cluster (828–832, 862–864, 895–906):** icon image lifts 4px, explore arrow nudges **(2px, −2px)**, explore label changes to **--ink-strong**, and active presses the card background to **--bg-sunken**. The icon-lift and arrow-nudge rules are each written twice — see finding F3.
- **.app-card__head** (833–841): flex, space-between, bottom hairline, padding/margin — holds the **.tab-chip** index and category label.
- **.app-card__shot** (842–845): bottom hairline and **margin-inline: -1.5rem**, which cancels the card's padding so the screenshot bleeds to the card edges while the head/icon/text stay inset. Combined with **.media-frame** this yields the 4/5 portrait override at 471.
- **.app-card__icon** (846–854): 4.5rem square, **margin-top: -2.25rem**, **position: relative; z-index: 1**, **--bg** fill, 0.25rem padding — the project icon deliberately straddles the seam between shot and body. Its img (855–861) repeats the contained/drop-shadowed/300ms-lift treatment.
- **Text and badges (865–885):** **.app-card__name** 1.5rem **--ink-strong** with **em** tinted by **--app-ink** (870–873); **.app-card__pitch** 0.9375rem/1.6 **--muted** (874–879); **.app-card__badges** wrapping flex with 0.4rem gap (880–885) containing platform/licence badges and the non-interactive StarCount.
- **.app-card__explore** (886–906): **margin-top: auto** pins it to the card bottom regardless of content length; 1.5rem top padding, **--muted → --ink-strong** on hover/focus, and a 0.875rem arrow SVG with a 200ms transform.

---

## 11. Project hero and share bar (908–979)

- **.project-hero** (909–912): **padding-block: clamp(3rem, 7vw, 5.5rem)**, centred — the detail-page masthead.
- **.project-hero__icon** (913–918): 6rem, centred with **margin: 0 auto 1.5rem**, drop-shadow.
- **.project-hero__kicker** (919–924): centred flex with 0.75rem gap — tab chip + category label.
- **.project-hero__title** (925–930): **max-width: 60rem**, centred, **clamp(2.25rem, 5.5vw, 4.5rem)**; its **em** accent (931–934) uses **--app-ink** so each project's headline accent matches its identity.
- **.project-hero__lede** (935–938): centred **lede** capped at 40rem.
- **.project-hero__actions** (939–945): wrapping centred flex, 0.75rem gap. At 639px and below it becomes a 2-column grid (1230–1233): buttons fill their column, the primary spans the full row, and an odd last button also spans both columns.
- **.project-hero__meta** (946–952): wrapping centred flex, **gap: 0.5rem 1.25rem**, mono faint text (from the markup's **hud-label text-faint**) holding platform, kind, status, licence badge and interactive StarCount. At 639px and below every even child (the **·** separators) is hidden (1234).
- **.share-bar** (953–979): a compact 2-column hairline grid (**gap: 1px** over **--line**, 1px border, **fit-content**, centred) whose cells (962–975) are mono uppercase with **min-height: 2.25rem**, paper background and **--muted** text. At 640px and above it becomes **auto repeat(4, minmax(0, auto))** (1241) so the five cells (Links label + four links) sit in one row; at 639px and below an odd last child spans the row (1225). Hover/focus invert the cell (976–979, 1296–1297). The figure/terminal variants of the hero are styled inside ProjectHero.astro's scoped **<style>**, not here.

---

## 12. Feature, shot and terminal foundations (981–1075)

- **.feature-grid** (982–985) and **.shot-grid** (1003–1006): plain 1px-gap grids; their column counts arrive at 640px and above (1243–1244). No background is set on these grids — the hairlines come from the cells' own borders instead of the gap ground used by **.app-grid**.
- **.feature-cell** (986–1002): 1.5rem padding + top hairline; **__top** is a space-between flex holding an empty spacer span and a numbered **hud-label**; **h3** gets a 2rem top margin (995–997); body **p** is 0.9375rem **--muted** with 0.5rem top margin (998–1002).
- **.shot-figure** (1007–1048): paper ground; **__head** (1010–1017) space-between with bottom hairline and **0.625rem 1.5rem** padding; **__frame** (1018–1020) bottom hairline and contains the media-frame plus ticks; **.shot-figure__frame .tick** is dimmed to 0.6 (1021–1023). **__full** (1024–1041) is the "Full size ↗" badge pinned bottom-right over the image with a translucent paper **color-mix** ground, **backdrop-filter: blur(6px)**, mono 0.625rem, opacity 0 to 1 on link hover/focus. **__caption** (1042–1048) repeats the space-between/flex pattern with **0.75rem 1.5rem** padding. **--wide** and **--full** span the whole grid row (1049–1052). The hover zoom on the inner **media-frame img** (1288–1289) uses the 500ms transition declared at 463.
- **.terminal** (1053–1075): 1px **--line** border on **--bg-sunken**; **__bar** (1057–1062) space-between mono strip with bottom hairline; **pre** (1063–1070) scrolls horizontally, mono 0.8125rem/1.7 in **--ink**; contained **img/video** fill the width with auto height (1071–1075). No syntax highlighting or runtime dependency — output is literal text from **project.terminal** or a captured image in TerminalPanel.astro.

---

## 13. Get-it foundations (1077–1131)

- **.getit** (1078–1082): single-column 1px-gap grid by default; at **1024px and above** it becomes **minmax(0, 7fr) minmax(0, 4fr)** (1267) — main copy 7/11, action rail 4/11.
- **.getit__main / __side** (1083–1087): **min-width: 0** (so long URLs cannot widen the grid track) and 1.5rem padding. Their **h3** uses **clamp(1.5rem, 2.5vw, 2.25rem)** (1088–1091).
- **.getit__main p** (1092–1096): **--muted**, **max-width: 40rem** — and, crucially, this selector is why the compound **.getit__main p.text-accent** rule at 234–235 exists.
- **.getit__checks** (1097–1104): wrapping flex, gap **0.5rem 1.5rem**, **--muted**, 0.875rem; the check-mark SVGs are coloured inline with **var(--app-ink, var(--accent-ink))** in GetIt.astro.
- **.getit__side** (1105–1110): flex column, centred vertically, 0.75rem gap — the primary/secondary buttons and link lists stack in reading order.
- **.link-list** (1111–1131): top hairline; its **a** and **div** rows are space-between flex with bottom hairline and **0.85rem 0** padding. **a:hover** colours **--accent-ink** (1123–1125) and, in the global keyboard-parity block (1294–1295), also **:focus-visible** with a **translateX(0.35rem)** nudge. **small** labels are mono 0.6875rem **--faint** (1126–1131).

---
## 14. About foundations (1133–1151)

- **.about-grid** (1134–1137): 1px-gap grid, two columns at 1024px and above (1268).
- **.about-cell** (1138–1140): 1.5rem padding. **p** (1141–1144) gets 1rem top margin and **--muted**; **p + p** (1145–1147) tightens to 0.75rem. These two rules are the ones that would otherwise defeat **.text-accent** (see section 5).
- **.about-method** (1148–1151): 2px **--accent** left rule with 1rem padding — the small "verified claims" callout in index.astro. Note it uses **--accent** (the fill token, unchanged in dark) rather than **--accent-ink**; the blue rule reads as a line, not text.

---

## 15. Final CTA and footer foundations (1153–1202)

- **.final-cta** (1154–1166): **padding-block: clamp(4rem, 9vw, 7rem)**, centred; **h2** capped at 52rem with **clamp(2.25rem, 6vw, 4.5rem)**; **p** capped at 36rem with 1.5rem auto margins. The buttons are supplied inline by FinalCta.astro.
- **.site-footer** (1167–1169): top hairline. **.footer-grid** (1170–1174): 1px-gap grid over **--line** — the same hairline technique; four columns from 768px (1260) and again from 1024px (1269), with **.footer-brand** spanning all columns (1261, 1270). **.footer-cell** (1175–1189) repaints **--bg**, pads 1.5rem block / **--gutter** inline, lists its links in a 0.6rem-gap column, and colours links **--muted** at 0.875rem. **.footer-brand .nav-logo** (1190) forces strong ink. Hover/focus (1191–1193, 1300–1301) goes to **--ink-strong** and adds an underlined, 3px-offset underline. **.footer-bottom** (1194–1202) is a wrapping space-between strip with top hairline, **--gutter** inline padding and 1rem block padding.

---

## 16. Progressive enhancement, parity and reduced motion (1204–1215, 1285–1320)

- **.js [data-reveal]** (1205–1210) hides and blurs reveal targets (opacity 0, translateY(22px), blur(6px)) with a **700ms var(--ease)** transition; **[data-reveal='in']** (1211–1215) restores them. The **.js** gate is added by the inline head script in **BaseLayout.astro**, which also has a 2500ms failsafe that removes the class if the reveal module never runs — so a JS failure can never leave the page invisible.
- **Keyboard parity block (1285–1301):** adds **:active** feedback to **.nav-cell** and **.nav-cta**, the shot zoom for both hover and focus, and a shared transition list for **.link-list a / .share-bar a / .hero-link / .footer-cell a**; then duplicates each hover rule with a **:focus-visible** twin. This is the accessibility pass that makes keyboard interaction visually identical to pointer interaction.
- **Reduced-motion block (1303–1320):** smooth scrolling becomes auto; all animations/transitions collapse to **0.01ms** with iteration count 1; reveals are forced visible; wordmark letters lose their animation; the galaxy is removed; the card-shot transition is removed; and all transform-based press/hover feedback is neutralised.

---

## 17. Why the specificity fixes exist (dedicated summary)

1. **Nav link active (530–532).** Highlight styling lives on the inner **.hud-label span**, not the anchor, so it hugs the text. The **aria-current="page"** attribute selector matches the same specificity as **:hover** (524) but is later in source order, so the active underline survives simultaneous hover/focus. The attribute is server-rendered by SiteNav.astro, which makes the state reliable without JS.
2. **Mobile button sizing (578–600).** **:not(.btn)** excludes the CTA anchor from the 48px bordered link-row treatment; **.mobile-nav .btn** then outranks both **.btn** (250) and **.btn--wide** (311) so the wide CTA is exactly panel width minus two gutters, with matching margins. The negative **outline-offset** (601–604) keeps the focus ring inside the clipped panel.
3. **app-grid > * (805).** Because hairlines are drawn by 1px grid gaps over a coloured ground, every child must repaint the paper. The child selector is a defensive contract independent of **.app-card**'s own background (811) and parallels **.grid-hairline > *** (450) and **.footer-cell** (1175). It is weak enough (0,1,0) that **.app-card:active** (832, 0,2,0) can still darken the card.
4. **Compound text-accent (234–235).** Container paragraph rules **.about-cell p** and **.getit__main p** outrank the bare utility; the compound selector restores accent colour. Deleting it as "duplicate" would silently mute those labels.
5. **Portrait card override (471).** **.app-card__shot.media-frame--portrait** (0,2,0) beats **.media-frame--portrait** (0,1,0), giving cards a usable 4/5 crop while gallery figures keep 9/20.

---

## 18. Bugs / defects / risks found (explicit)

All severities are relative to this static portfolio. Findings are ordered by severity, then by line number.

**F1 — LOW — Disabled secondary-button hover rule is unreachable.** **global.css:276–286.** The shared disabled selector sets **pointer-events: none** at line 282; a disabled element is therefore never the hover target, so **.btn--secondary:disabled:hover { border-color: var(--line); }** (284–286) can never match. Proposed fix: delete lines 284–286 (keep **pointer-events: none**, which is the real click guard for disabled anchors via **aria-disabled**). If the intent was to neutralise the hover inversion for disabled buttons, do it with a non-hover selector such as **.btn--secondary:disabled { border-color: var(--line); }**.

**F2 — LOW — Duplicate display declaration.** **global.css:579 and 582.** **.mobile-nav a:not(.btn)** declares **display: block** and then, three lines later, **display: flex** in the same rule block. The first is dead. Proposed fix: remove line 579.

**F3 — LOW — Duplicated hover transforms in app cards.** **global.css:828–829 vs 862–864** (icon image lift) and **global.css:830–831 vs 904–905** (explore arrow nudge). The earlier pairs already cover both **:hover** and **:focus-visible**; the later pairs repeat only **:hover** with identical declarations. Harmless today (keyboard parity is preserved by the earlier pair) but a maintenance trap if one copy is edited. Proposed fix: keep the combined hover+focus pairs and delete 862–864 and 904–905.

**F4 — LOW — Dead tokens and dead selectors.** **global.css:61 and 89** define **--danger** in both themes with **zero** **var(--danger)** references anywhere in **src/**. **global.css:301–310** (**.btn--ghost**) and **global.css:444–452** (** .grid-hairline** / **.grid-hairline > *** ) have zero matching elements in any **.astro** file (verified by scanning all components/pages). Proposed fix: remove them, or wire them up if they were meant as extension points. **--bg-raised** is *not* dead: it is consumed by **src/pages/404.astro:55**.

**F5 — LOW/MEDIUM — No-JS fallback can briefly reveal the hidden mobile panel on JS-enabled loads.** **global.css:1248–1250** shows **.mobile-nav[hidden]** whenever **html** lacks **data-nav-js**. That attribute is set only by the nav module in **SiteNav.astro** (after it queries toggle and panel), while module scripts are deferred. A paint between DOM parse and module execution therefore satisfies the no-JS condition and can flash the menu panel over the page before it is hidden. Proposed fix: set **document.documentElement.dataset.navJs = '1'** in the inline head script of **BaseLayout.astro** (which runs synchronously before first paint), and leave the nav module only to manage behaviour. Keep the CSS fallback for genuinely script-less clients.

**F6 — LOW — Fragile text utility.** **global.css:231–235.** Bare **.text-accent** (0,1,0) loses to any **.container p** colour rule (0,1,1); the site compensates with the compound selector at 234–235. Any new muted paragraph container will silently mute its accent labels again. Proposed fix: raise the utility's specificity (for example **p.text-accent** or a dedicated cascade layer ordered after component rules) and drop the per-container patches.

**F7 — LOW — Cross-file: duplicated hairline child rule is dead in the built output.** The global contract at **global.css:805** works: built CSS contains **.app-grid>*{background:var(--bg)}** and the cards are direct children. But **FamilyGrid.astro** re-implements it as **.family-grid > * { background: var(--bg) }**; Astro scopes it to **.family-grid[data-astro-cid-ltggxmqx]>[data-astro-cid-ltggxmqx]**, while the AppCard root in the shipped **dist/apps/ironpulse/index.html** is an anchor with **class="app-card app-calcsuite"** and **no** scope attribute. The rule matches nothing (harmless only because **.app-card** has its own background at line 811). Proposed fix: use **:global()** in FamilyGrid.astro or rely solely on **.app-card**'s background.

**F8 — LOW — No-op in reduced-motion reset.** **global.css:1319.** **.link-list a:hover { transform: none; padding-left: 0; }** — the hover effect being cancelled is a **translateX(0.35rem)** transform (1295), not padding; **.link-list a** already has **padding: 0.85rem 0** (1120). **padding-left: 0** is a dead declaration. Proposed fix: remove it (keep **transform: none**).

**F9 — LOW — Dual source of truth for project accents.** **global.css:93–112** vs **src/data/projects.ts**. The CSS **.app-*** classes and the **accent** / **accentInk** data fields encode the same nine colours, but no component reads the data fields. A designer updating one source will not update the other. Proposed fix: either delete the unused data fields or have the page emit the tokens from the data (for example via an inline **--app** / **--app-ink** style on the **app-*slug*** wrapper) and keep CSS as fallback only.

**F10 — LOW — Centre-cropped portrait thumbnails can clip content.** **global.css:453–471, 842–845.** **.media-frame img** is **object-fit: cover** with no **object-position** override, and **.app-card__shot.media-frame--portrait** forces a 4/5 crop on screenshots authored for 9/20. Portrait screenshots with important top/bottom UI can be cut off in cards. Proposed fix: allow a per-shot **object-position** (for example a data-driven inline style) or use **object-fit: contain** with a placeholder ground for these thumbnails.

**Non-defects explicitly checked (evidence):**

- **Project token scope is correct.** All nine slugs in **src/data/projects.ts** have a matching **.app-*** class (93–101), and the classes are applied where consumed: AppCard.astro:18, index.astro:53, **src/pages/apps/[slug].astro:27**. Every **var(--app…)** / **var(--app-ink…)** consumer therefore resolves to the intended identity.
- **Font weight ranges are accurate.** WOFF2 table-directory parsing of both latin files shows **fvar**, **gvar** and **avar** tables, confirming genuinely variable fonts behind the 100–900 / 300–700 declarations (lines 12, 31).
- **Sticky nav is not broken by overflow.** **overflow-x: clip** (134) was chosen over **hidden** precisely so body does not become a scroll container for **position: sticky** (474–477).
- **Reduced-motion, no-JS reveal and keyboard parity are all implemented** (1303–1320; BaseLayout.astro inline failsafe; 1285–1301), so the interactive foundations degrade safely.
