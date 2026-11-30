# 13 — ScrollRuler: the ArtCraft-inspired scroll instrument

**Scope:** `src/components/ScrollRuler.astro` (409 lines, read in full) plus its cross-file
contracts: `src/layouts/BaseLayout.astro`, `src/components/SectionFrame.astro`,
`src/styles/global.css`, `src/pages/index.astro` and the companion star-count script
in `BaseLayout.astro`. All line numbers below refer to `ScrollRuler.astro` unless another
file is named explicitly.

**Summary:** a fixed, full-height, 60 px right-hand rail rendering a 101-tick percent
track, a glowing needle with an odometer-style three-digit readout, and large section
letters that queue up and ride the rail — driven purely by native document scroll
position, never by scroll hijacking.

---

## 1. What the component is and how it is mounted

The file has four parts:

| Part | Lines | Responsibility |
|---|---|---|
| Frontmatter | 1–13 | Build static data used by the template |
| Markup | 15–55 | The rail DOM (frost, ticks, needle, readout, letters host) |
| Scoped `<style>` | 57–230 | Geometry, entrance animations, modes, reduced motion |
| `<script>` (Astro-bundled module) | 232–408 | All runtime behaviour |

- **Frontmatter (8–12):** `ticks = Array.from({ length: 101 }, (_, p) => ({ p, major: p % 5 === 0 }))`
  gives tick indices `p = 0…100`. `p % 5 === 0` makes **21 major ticks** (0, 5, 10, …, 100)
  and 80 minor ticks. `digits = '0123456789'.split('')` (12) supplies the ten glyphs
  for each odometer column. Both arrays are computed at build time — no client-side
  tick DOM generation.
- **Mount:** `BaseLayout.astro:5` imports the component and `:101` renders
  `<ScrollRuler />` as the **last child of `<body>`**, after `<main id="main">`
  (`:99`) and `<SiteFooter />` (`:100`). Being last matters: when its deferred
  module script runs, every `[data-ruler-label]` section is already parsed (§8).
- **Design intent (lines 2–7):** `Native document scrolling is never hijacked.` The JS
  only reads `window.scrollY` and writes `window.scrollTo()` in response to
  *explicit* rail interaction (keyboard/click); it never installs a wheel/touch
  scroll-consuming handler.

---

## 2. Markup anatomy (lines 15–55)

### 2.1 The rail root (15–26)

```astro
<div class="ruler" data-ruler role="scrollbar" tabindex="0"
     aria-label="Page position" aria-orientation="vertical"
     aria-controls="main" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
```

- `class="ruler"` is the **JS hook**: `document.querySelector<HTMLElement>('.ruler')` (233).
- `data-ruler` (17) is a **valueless attribute on the div**. It is *not* what the CSS
  mode selectors target — those target `html[data-ruler='on'|'static'|'off']`
  (74, 77, 80, 213). The div attribute is effectively inert/dead markup (§10 O-2).
- `role="scrollbar"` + `aria-orientation="vertical"` + `aria-valuemin="0"` /
  `aria-valuemax="100"` / `aria-valuenow="0"` (18, 21, 23–25) declare a
  **percent-based vertical scrollbar**. The initial `aria-valuenow="0"` is overwritten
  on the first `draw()` because `prevPct` starts at `-1` (264, 343–346).
- `aria-label="Page position"` (20) names it; `aria-controls="main"` (22) points at
  `<main id="main">` in `BaseLayout.astro:99`.
- `tabindex="0"` (19) makes it a **keyboard tab stop** even though it is a `<div>`;
  the keyboard handler is at 378–390 (§6.6). When CSS hides the rail (`display:none`),
  the browser removes it from the tab order automatically.

### 2.2 Frost layer (27)

`<div class="ruler__frost" aria-hidden="true"></div>` — a purely decorative blurred
scrim behind the ticks. `aria-hidden` keeps it out of the accessibility tree (§7).

### 2.3 Tick track (29–38)

`<div class="ruler__ticks" data-ruler-track aria-hidden="true">` is the moving track:
JS sets its pixel height to the document height (270) and translates it by
`-scrollY + drift` (338). Inside it, one `<div class="ruler__tick">` per `p` (32):

- `style="top:${p}%"` — percentage of the track's explicit height, i.e. document Y.
- `data-tick` — currently unused by JS; a leftover/styling hook.
- `class="ruler__tick--major"` added for the 21 major ticks.
- Child `<span class="ruler__tick-line" data-tick-line style="--i:${p}">` (33) — the
  hairline itself. `--i` carries the tick index into CSS for the **staggered entrance
  delay** (117). JS selects all 101 of these into `lines` (240) for velocity stretch.
- For majors only: `<span class="ruler__tick-label">{p}</span>` (34) with the raw
  index (0–100, **not** zero-padded). These labels are static; the odometer is separate.

### 2.4 Needle and readout (40–52)

```astro
<div class="ruler__needle" data-ruler-needle aria-hidden="true">
  <span class="ruler__needle-line"></span>
  <span class="ruler__readout" data-ruler-readout>
    <span class="ruler-digits" data-ruler-digits>
      {[0, 1, 2].map(() => (
        <span class="ruler-digit-col" data-digit-column>
          {digits.map((digit) => <span>{digit}</span>)}
        </span>
      ))}
    </span>
    <span class="ruler__percent">%</span>
  </span>
</div>
```

- The needle wrapper is transformed vertically by JS (339). It has `height: 0` (147),
  so it is a positioning origin, not a visible box.
- `ruler__needle-line` (41) is the 1 px accent hairline with a glow (150–157).
- `data-ruler-readout` (42) is the JS hook used to **flip the readout above the needle**
  near the viewport bottom (341). `data-ruler-digits` (43) is a query hook JS does
  **not** use (it queries `[data-digit-column]` instead, 241).
- **Three digit columns** (44–48, one per hundreds/tens/ones place), each containing
  **ten glyph spans** (46) from `digits` (12). Total: 30 glyph spans. JS selects the
  three columns into `columns` (241) and translates each by `-digit em` (352) —
  the odometer.
- `ruler__percent` (50) is the literal `%$T suffix.

### 2.5 Letters host (54)

`<div class="ruler__letters" data-ruler-letters aria-hidden="true"></div>` is **empty in
the template**. `buildLetters()` (278–297) fills it at runtime with one
`<div class="ruler__group">` per `[data-ruler-label]` section, each containing
`<span class="ruler-letter">` glyphs. `aria-hidden` ensures the decorative letters
never duplicate section names for screen readers (§7).

### 2.6 Why `:global(.ruler-letter)` is required (194–210)

Astro scopes a component's `<style>` by appending a generated hash class to every
selector and to every element **present in the component's own template**. The
`.ruler-letter` spans are **created at runtime** with `document.createElement('span')`
and `el.className = 'ruler-letter'` (288–289); they are never part of the compiled
Astro template, so Astro cannot attach the scope hash to them. A plain
`.ruler-letter {}` would compile to something like `.ruler-letter.astro-XXXX` and
would therefore **never match the injected spans**. Wrapping the selector in
`:global(.ruler-letter)` emits it as a global rule so it styles the runtime-created
glyphs. The same reasoning applies to the `:global(html[…])` selectors (74, 77, 80, 213):
they target the document root, outside the component scope.

Note also that `.ruler__group` (285) has **no CSS rule anywhere** — deliberate: the
group is a plain static `<div>`, so the absolutely positioned `.ruler-letter`
children resolve their containing block against the nearest positioned ancestor,
`.ruler__letters` (189–193, `position:absolute; inset:0`), which spans the full
viewport height from y=0. `left:0; top:0; width:100%` therefore means “full rail width
at viewport top”, and JS translates each glyph to its absolute viewport Y (323).

---

## 3. CSS anatomy (lines 57–230)

### 3.1 Rail anchoring and stacking (58–69)

```css
.ruler {
  --ruler-w: 60px;                /* 59 */
  position: fixed;                /* 60 */
  z-index: 40;                    /* 61 */
  top: 0; bottom: 0;              /* 62, 64 — full viewport height */
  right: max(0px, calc((100vw - var(--page)) / 2 - var(--ruler-w))); /* 63 */
  width: var(--ruler-w);          /* 65 */
  overflow: hidden;               /* 66 */
  cursor: crosshair;              /* 67 */
  pointer-events: auto;           /* 68 */
}
```

- `--ruler-w: 60px` is the single source of truth for width (65) and the right-offset
  formula (63).
- **Anchoring formula:** `right = max(0, (W−1280)/2 − 60)` for viewport width W, with
  `--page: 80rem` = 1280 px (`global.css:69`). At W=1400 → `max(0,60−60)=0` →
  rail flush right, page right edge at x=1340, rail occupying x=1340…1400. At W=1600 →
  `right=100px`, rail occupies x=1440…1500, immediately outside the page's right
  edge (1440). Below W=1400 the formula goes negative, so `max(0px, …)` clamps it —
  but those widths are hidden by the mode/media rules (§3.3), so no overlap occurs.
- `z-index: 40` sits **below** the sticky nav (`z-index:50` in `global.css`)
  but above section eyebrows (`z-index:30` in `SectionFrame.astro`), so the rail
  is overlayed by the nav at the very top and otherwise floats above content.
- `pointer-events: auto` (68) explicitly re-enables clicks (the letters host at 192
  opts back out with `pointer-events:none`); `cursor: crosshair` (67) signals
  the click-to-scroll affordance.
- `overflow: hidden` (66) clips letters/needle translated beyond the 60 px rail.

### 3.2 Focus ring (70–73)

`:focus-visible { outline: 2px solid var(--accent-ink); outline-offset: -2px; }` — an
**inset** ring (negative offset keeps it inside the rail despite `overflow:hidden`).
`--accent-ink` is theme-dependent: `#1659c4` light (`global.css:58`),
`#74aaff` dark.

### 3.3 Mode-driven visibility and native scrollbar suppression (74–84, 212–216)

- `:global(html[data-ruler='off']) .ruler { display: none; }` (74–76) hides the rail
  in coarse-pointer / narrow / off scenarios.
- `:global(html[data-ruler='on']) { scrollbar-width: none; }` (77–79) plus the WebKit
  pseudo-element (80–84) `display:none; width:0; height:0` hide the **native**
  scrollbar whenever the custom ruler is active; it returns in all other modes.
- `@media (max-width:1399px) { :global(html[data-ruler]) .ruler { display:none; } }`
  (212–216) hides the rail below 1400 px **regardless of dataset value** (the attribute
  selector is value-less). This is the CSS half of the JS `min-width:1400px` gate (250).

### 3.4 Frost mask (86–94)

`background: color-mix(in srgb, var(--bg) 55%, transparent)` + `backdrop-filter: blur(9px)`
(with `-webkit-` twin) create the frosted scrim. The **mask** (92–93) is a
`linear-gradient(to left, …)` with stops `#000 40%` → `.746 47.5%` →
`.531 55%` → `.355 62.5%` → `.218 70%` → `.115 77.5%` → `.047 85%` →
`.010 92.5%` → `transparent 100%`. With `to left`, 0% is the right edge, so
the mask is fully opaque over the rightmost 40% of the rail (where ticks, needle and
readout live) and fades to zero at the left edge, avoiding a hard seam against page content.

### 3.5 Tick cascade and labels (96–141)

- `.ruler__ticks`: `position:absolute; inset-inline:0; top:0; will-change:transform` —
  JS writes `height` (270) and `transform` (338).
- `.ruler__tick`: `position:absolute; inset-inline:0; height:0` — `top:p%`
  resolves against the track's explicit pixel height.
- `.ruler__tick-line` (107–118): 10 × 1 px hairline anchored `right:0`,
  `transform-origin: right center` so `scaleX()` grows leftward from the rail edge;
  `background: var(--ink)`, `opacity:.4`. Entrance:
  `ruler-tick-in 1s cubic-bezier(0.22,1,0.36,1) backwards` with
  `animation-delay: calc(700ms + var(--i) * 10ms)` → **700 ms … 1700 ms** stagger across
  the 101 ticks. `backwards` fill applies the `from` state during the delay.
- `.ruler__tick--major .ruler__tick-line` (119–122): width 20 px, opacity .8.
- `.ruler__tick-label` (123–134): `right:24px; top:0; translateY(-50%)`, mono 9 px,
  `letter-spacing:.08em`, `color: var(--muted)`,
  `animation: ruler-fade-in 700ms ease 900ms backwards`.
- Keyframes (135–141): `ruler-tick-in` `from { scaleX(0); opacity:0 } to { scaleX(1) }`;
  `ruler-fade-in` `from { opacity:0 }`.
- **Cascade interaction:** during the entrance animation CSS animations outrank inline
  styles in the cascade, so JS's per-frame `scaleX(...)` stretch (368) is not visible
  on a tick until its entrance animation finishes (~1.7 s + 1 s for the last tick).
  Cosmetic and self-resolving (O-3).

### 3.6 Needle, readout, odometer (143–187)

- `.ruler__needle`: `absolute; inset-inline:0; top:0; height:0; will-change:transform`.
- `.ruler__needle-line` (150–157): full-width 1 px `background: var(--accent)`
  (`#2d81ff`, `global.css:57`) with `box-shadow: 0 0 6px var(--accent)`.
- `.ruler__readout` (158–169): `absolute; right:2px; top:4px; display:flex;
  align-items:center`, mono 9 px, `.08em` tracking, `color: var(--accent-ink)`,
  `white-space:nowrap`. JS flips `top` to `-14px` when the needle nears
  the bottom (341).
- `.ruler__percent`: `margin-left:2px`.
- **Odometer:** `.ruler-digits` (173–178) is `display:inline-flex; height:1em;
  overflow:hidden; line-height:1`. `.ruler-digit-col` (179–183) is a vertical flex
  stack of ten 1-em spans with
  `transition: transform 280ms cubic-bezier(0.2,0.9,0.2,1)` — this is the whole
  animation; JS only sets `translateY(-digit em)` (352) when a digit changes (350).
  Digit 9→0 slides the column back up through all glyphs rather than wrapping (minor
  cosmetic quirk, no functional impact).

### 3.7 Letter typography and state transition (189–210)

`:global(.ruler-letter)`: `position:absolute; left:0; top:0; width:100%;
text-align:center`, `font-family: var(--font-display)` (Archivo),
`font-size:34px`, `font-weight:620`, `font-stretch:118%`,
`line-height:1`, `color: var(--ink-strong)`, double
`text-shadow: 0 0 4px var(--bg), 0 0 10px var(--bg)` for legibility over content,
`will-change: transform, opacity`, `transform-origin:center`,
`transition: opacity 180ms linear`. **Only opacity is CSS-transitioned**; transform is
driven every frame by JS (323), so a CSS transition on it would fight the rAF loop.
The 180 ms opacity fade smooths materialise/vanish as sections enter/leave.

### 3.8 Responsive hide and reduced motion (212–229)

- Narrow: `@media (max-width:1399px)` hides the rail for any `data-ruler` value (§3.3).
- `@media (prefers-reduced-motion:reduce)` (217–229):
  - `.ruler__tick-line, .ruler__tick-label { animation:none; opacity:.45 }` — no
    stagger, static dimmed ticks at their natural `scaleX(1)`.
  - `.ruler-digit-col { transition:none }` — the odometer snaps.
  - `.ruler__letters { display:none }` — letters removed entirely (JS also skips
    `paintLetters()` because mode is `static`, 300/357).
  - Reinforced by the **global** reduced-motion block in `global.css:1303–1320`
    (`animation-duration: .01ms !important`, `transition-duration: .01ms !important`,
    `html { scroll-behavior:auto }`, which also makes JS `behavior:'auto'`
    scrolls consistent at 389/396).

---

## 4. JavaScript — state, constants and helpers (232–265)

The module guards on `const rail = document.querySelector('.ruler')` (233) and does
everything inside `if (rail) { … }` (234) so a missing element is a no-op.

**Element handles (235–241):** `root = document.documentElement`; `track` (29),
`needle` (40), `readout` (42), `letterHost` (54) via their `data-*`
hooks; all 101 `lines` (240) and 3 `columns` (241) via
`querySelectorAll<HTMLElement>`.

**Geometry constants (243–245):**

| Constant | Value | Meaning |
|---|---|---|
| `NAV_H` | 48 | Assumed nav height in px (≈ `--nav-h: 3rem`, `global.css:68`) |
| `PAD` | 12 | Top/bottom inset in px |
| `BASE` | 60 | `NAV_H + PAD` — the needle's y at 0 % |

**Local `span` (recomputed at 301/335/394):**
`Math.max(1, vh - NAV_H - 2*PAD) = vh - 72` — usable needle travel from y=60 to y=`vh-12`.

**Helpers (246–248):**
- `clamp01(n) = Math.max(0, Math.min(1, n))` — every normalized value passes through it.
- `easeInOut(t)` — standard cubic ease-in-out: `4t³` below 0.5, else
  `1 − (−2t+2)³/2`. Used for letter queue→ride interpolation (316).

**Mutable state (259–265):** `docH` (document scrollHeight), `vh` (innerHeight),
`lastY` (previous scrollY for velocity, seeded with current scrollY), `velocity`
(smoothed), `frame` (rAF id used as a 0/!0 scheduler flag), `prevPct` (`-1`
sentinel), `prevDigits` (`[-1,-1,-1]` sentinels). The sentinels guarantee the first
`draw()` writes `aria-valuenow` and all three digit columns even at 0 %.

---

## 5. Modes: `fine`, `reduced` and `setMode()` (250–257)

```js
const fine = matchMedia('(pointer: fine) and (hover: hover) and (min-width: 1400px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const setMode = () => {
  root.dataset.ruler = !fine.matches ? 'off' : reduced.matches ? 'static' : 'on';
};
setMode();
fine.addEventListener('change', () => { setMode(); request(); });
reduced.addEventListener('change', () => { setMode(); request(); });
```

Three states written to `<html data-ruler="…">`, which the CSS in §3.3/§3.8 reads:

| Mode | Trigger | CSS effect | JS effect |
|---|---|---|---|
| `on` | fine pointer + hover + ≥1400 px, no reduced motion | rail visible; native scrollbar hidden; stagger animations live; letters live | full `draw()`: velocity stretch + `paintLetters()` (357–371) |
| `static` | same but `prefers-reduced-motion:reduce` | rail visible; no tick animation (opacity .45); no odometer transition; **letters hidden** | `draw()` still moves track/needle and updates digits + aria, but skips velocity/letters (357 guard) |
| `off` | coarse pointer, no hover, or <1400 px | rail `display:none` (74–76); native scrollbar remains | `draw()` still runs on scroll, still moves track/needle/digits/aria, but skips velocity/letters |

Important: the JS is **not gated by mode** — the module runs and installs listeners in all
three modes; only the `if (root.dataset.ruler === 'on')` block (357) is gated. Live
`matchMedia` `change` listeners (256–257) re-evaluate on pointer/zoom/width/
preference changes and schedule a redraw.

### 5.1 Consistency with the BaseLayout inline-script gate

`BaseLayout.astro:64–92` contains a blocking `<script is:inline>` in `<head>`
that sets the **same** attribute before paint:

- `:68` `matchMedia('(pointer: fine) and (hover: hover) and (min-width: 1400px)')` —
  **byte-identical** query to ScrollRuler's `fine` (250).
- `:69` `matchMedia('(prefers-reduced-motion: reduce)')` — identical to `reduced` (251).
- `:70` `document.documentElement.dataset.ruler = !fineRuler ? 'off' : reducedRuler ? 'static' : 'on'`
  — identical precedence to `setMode()` (253).

This duplication is deliberate and consistent: the inline script prevents a flash of the
native scrollbar / rail before the deferred module executes; the module then recomputes
and takes over with live change listeners. Both wrap matchMedia work in `try/catch`
(inline `:67–71`); the module has no try but `matchMedia` is universally available.
The inline script also adds `.js` (66), sets the theme (72–84), and installs a 2.5 s
reveal failsafe (85–90) — none of which interact with the ruler.

---

## 6. JavaScript — measurement, letters, drawing, interaction (267–406)

### 6.1 `measure()` (267–272)

Refreshes `docH = document.documentElement.scrollHeight` and `vh = window.innerHeight`,
sets `track.style.height = docH px` (270), then calls `request()`. Wired to:

- `window.resize` (400, passive),
- `ResizeObserver` on `document.body` (401–402) — catches content-driven height
  changes (images, reveals),
- `document.fonts?.ready.then(measure).catch(() => {})` (403) — re-measures after web
  fonts swap, since Archivo/JetBrains Mono (`global.css:1–42`) can change layout height,
- the initial call at 405.

The optional chain short-circuits the whole `.then().catch()` chain if `document.fonts`
is absent, so no throw; the explicit `measure()` at 405 covers that case.

### 6.2 `buildLetters()` (274–297)

- Clears `letterHost` with `replaceChildren()` (280).
- Selects every `[data-ruler-label]` element in **document order** (281) — supplied by
  `SectionFrame.astro:12` (`data-ruler-label={label}`) and by the hero in
  `index.astro:14` (`data-ruler-label="JuggyBob"`).
- Normalisation (282): `(dataset.rulerLabel || '').toUpperCase().replace(/\s+/g, ' ').trim()`
  — uppercase, collapse whitespace, trim.
- One `<div class="ruler__group">` (284–285) per section; for each non-space char
  (286–287) creates a `<span class="ruler-letter">` with that char (288–291).
- Stores `{ el, index, total }` per letter (292); `total` recomputed as
  `text.replace(/ /g,'').length` (non-space glyph count). `groups` is
  `{ section, letters }` (275–277, 295).
- Called once at 404, after the module has the full parsed DOM.

### 6.3 `paintLetters()` (299–327)

Early-returns unless mode is `on` (300). For each group:

- `rect = section.getBoundingClientRect()` (304).
- **Active test** (305): `rect.top <= marker && rect.bottom > marker` where
  `marker = vh*0.45` (302) — a section owns the letters while its 45 %-viewport
  marker line is inside it.
- **Approach** (306): `clamp01((marker − rect.top)/Math.max(1, vh*0.2))` — ramps 0→1
  as the section's top travels from the marker up to 0.2·vh above it.
- **Ride target** (307): `tickY = Math.max(130, BASE + Math.max(0, Math.min(1, section.offsetTop / Math.max(1, docH))) * span)`
  — maps the section's document position onto the same needle scale, clamped ≥130 px to
  stay below the nav. (Uses `clamp01` in the source.)
- For each letter of an active group:
  - `sf = 0.16` (stagger factor), `extent = 1 + (total−1)*sf` (313–314).
  - `pi = clamp01(approach*extent − index*sf)` (315) — per-letter **stagger** so
    glyphs materialise left-to-right.
  - `e = easeInOut(pi)` (316).
  - `queueY = vh − 18 − (total − index)*13` (317) — start: a row near the
    viewport bottom, spaced 13 px per glyph.
  - `rideY = tickY − (total/2 − index)*11` (318) — final: centred on the
    section's tick, spaced 11 px.
  - `y = queueY + (rideY − queueY)*e` (319) — vertical interpolation.
  - `arc = −28*4*e*(1−e)` (320) — a parabolic leftward bow peaking at −28 px.
  - `rot = −90*e` (321) — letters rotate up to −90° as they settle.
  - `scale = 1 − 0.41*e` (322) — shrink to 59 %.
  - One `translate3d(arc, y, 0) rotate(rot) scale(scale)` write (323), rounded with
    `.toFixed(1)/.toFixed(3)` to limit string churn.
  - `opacity = Math.min(1, pi*1.4)` (324) — quick fade-in.
- Inactive letters: `opacity='0'` and `continue` (309–311); transform left as-is
  (the 180 ms opacity transition hides them).

### 6.4 `draw()` (329–372) — the core frame

1. `frame = 0` (330) clears the scheduler flag; early return if no track/needle (331).
2. **Progress** (332–334): `scrollY = window.scrollY`;
   `maxScroll = Math.max(1, docH − vh)`; `progress = clamp01(scrollY/maxScroll)`.
3. **Needle geometry** (335–340): `span = vh − 72`;
   `drift = BASE − progress*(NAV_H + 2*PAD) = 60 − progress*72`;
   `ny = BASE + progress*span = 60 + progress*(vh−72)`.
   - `track.style.transform = translate3d(0, -scrollY + drift, 0)` (338).
   - `needle.style.transform = translate3d(0, ny, 0)` (339).
   - `needle.style.opacity = clamp01(progress/0.03)` (340) — fades in over first 3 %.
   - `readout.style.top = ny > vh - 26 ? '-14px' : '4px'` (341) — flip above the needle
     near the bottom so digits stay in the viewport.
4. **Alignment proof:** a tick `t` sits at document Y `t/100·docH`; after the track
   translate its viewport Y is `t/100·docH − scrollY + drift`. With
   `scrollY = progress·(docH−vh)` and `drift = 60 − 72·progress`, substituting
   `t = progress` yields exactly `60 + progress·(vh−72) = ny`. The needle points at
   the correct tick for all progress values — `drift` exists precisely to reconcile
   the 60 px/12 px insets with the full-document tick scale.
5. **Percent / ARIA / odometer** (343–355): `pct = Math.round(progress*100)`; if changed
   from `prevPct`, update `aria-valuenow` (346), zero-pad to 3 chars (347), and
   for each of the three columns translate by `-digit em` (348–354) only when that
   digit changed (350). The only place `aria-valuenow` is written.
6. **Mode-gated effects** (357–371), only when `on`:
   - `dt = 1/60` (358) assumed frame time; `raw = (scrollY−lastY)/dt` (359);
     `velocity += (raw−velocity)*0.25` (360) — 25 % exponential smoother;
     `lastY = scrollY` (361); `velNorm = clamp01(Math.abs(velocity)/3000)` (362).
   - `needleDocY = progress*docH` (363). For each tick line,
     `t = Number(line.dataset.i)` (365),
     `dist = Math.abs((t/100)*docH − needleDocY)` (366); if `dist < 180`,
     `boost = velNorm*(1 − dist/180)²` (367); write `scaleX(1 + 0.6*boost)`
     (368). Near the needle, fast scrolling stretches ticks up to 1.6×, falling off
     quadratically within 180 document px.
   - `paintLetters()` (370).

### 6.5 `request()` (374–376)

`if (!frame) frame = requestAnimationFrame(draw)` — coalesces all scroll/resize/mode
events into at most one frame per paint. `draw` resets `frame=0` at its start (330),
so a scroll arriving mid-frame schedules exactly one follow-up.

### 6.6 Keyboard interaction (378–390)

On the rail's `keydown`:

| Key | Target |
|---|---|
| `ArrowDown` | `scrollY + vh*0.01` (1 % viewport) |
| `ArrowUp` | `scrollY − vh*0.01` |
| `PageDown` | `scrollY + vh*0.1` (10 % viewport) |
| `PageUp` | `scrollY − vh*0.1` |
| `Home` | 0 |
| `End` | `max = docH − vh` |

Unhandled keys return without `preventDefault()` (387). Handled keys are clamped via
`clamp01(target/max)*max` and scrolled with
`behavior: reduced.matches ? 'auto' : 'smooth'` (389). This gives the
`role="scrollbar"` element genuine keyboard operability (§7).

### 6.7 Click-to-scroll (392–397)

From the rail's `getBoundingClientRect()`:
`p = clamp01((clientY − rect.top − BASE)/span)` (395) — maps the clicked y to the
same 60…`vh−12` needle scale — then
`window.scrollTo({ top: p * Math.max(1, docH - vh), behavior: reduced.matches ? 'auto' : 'smooth' })`
(396). Clicks anywhere on the rail (including the readout) scroll; the letters host is
`pointer-events:none` (192) so it never swallows them.

### 6.8 Listener wiring and startup (399–406)

`scroll → request` (399, passive), `resize → measure` (400, passive),
`ResizeObserver(body) → measure` (401–402), `fonts.ready → measure` (403),
then `buildLetters()` (404), `measure()` (405), `draw()` (406). The final
synchronous `draw()` paints the correct initial state without waiting for a scroll
event. No teardown (fine for a static, non-SPA site).

### 6.9 Where the "first visit" star logic is **not**

The star-count logic — `const firstVisit = Object.keys(cache).length === 0` and
`if (firstVisit && !document.querySelector('.stars__value[aria-busy="true"]')) return;` —
lives in the **companion** inline script in `BaseLayout.astro` (star refresh block,
`TTL = 6h`, `RETRY = 15m`, key `jb:stars:v1`, GitHub API fetch with 6 s
AbortController timeout and a shared `__cooldownUntil`). It is rendered via
`src/components/StarCount.astro` (`data-stars`, `.stars__value` with
`aria-live="polite"` / `aria-busy`). **None of that is in ScrollRuler.astro** — the
ruler never calls `fetch`, never touches `localStorage`, and has no
`firstVisit` variable. The two features merely share the same page and the same
`BaseLayout` host.

---

## 7. Accessibility

- **Role & metadata:** `role="scrollbar"`, `aria-orientation="vertical"`,
  `aria-valuemin=0/max=100/valuenow`, `aria-label="Page position"`,
  `aria-controls="main"` (18–25). `aria-valuenow` is a live percent (343–346).
- **Keyboard:** `tabindex="0"` (19) + Arrow/Page/Home/End handler (378–390) with
  `preventDefault` and reduced-motion-aware scroll behavior. The inset
  `:focus-visible` ring (70–73) makes the focused rail visible.
- **Decorative content hidden:** frost (27), tick track (29), needle (40) and letters
  host (54) are all `aria-hidden="true"`, so the 101 tick labels, the odometer
  digits and the large section letters never pollute the accessibility tree. The
  meaningful position is exposed exactly once via `aria-valuenow`.
- **Reduced motion:** mode `static` + CSS (217–229, reinforced
  `global.css:1303–1320`) removes all letter motion and tick animation and snaps the
  odometer; keyboard/click scrolls use `behavior:'auto'` (389/396).
- **Caveats:** (a) `aria-controls="main"` points at `<main>` rather than the actual
  scroll container (the document/viewport) — see BUG-5; (b) there is no
  `aria-valuetext` (e.g. “Section 2 of 4, 47 %”), so the percent is the only
  announced value; (c) hiding the native scrollbar in `on` mode (77–84) removes an
  orientation cue for users who rely on it, though the rail itself is visible and
  operable.

---

## 8. Cross-file dependency map

| Dependency | File:line | Contract |
|---|---|---|
| Mount | `BaseLayout.astro:5, 99–101` | Import + render `<ScrollRuler />` as last body child; `<main id="main">` satisfies `aria-controls` |
| Mode gate (pre-paint) | `BaseLayout.astro:64–92` (esp. 68–70) | Identical `matchMedia` queries → identical `data-ruler` value before the module loads (§5.1) |
| Section labels | `SectionFrame.astro:12` | `data-ruler-label={label}` consumed by `buildLetters()` (281) |
| Hero label | `index.astro:14` | `data-ruler-label="JuggyBob"` — first letter group |
| Page width token | `global.css:69` `--page: 80rem` | Used in the right-offset formula (63) |
| Nav-height token | `global.css:68` `--nav-h: 3rem` | Mirrored by JS `NAV_H = 48` (243); must stay in sync |
| Colour tokens | `global.css:45–72` + dark overrides | `--bg`, `--ink`, `--ink-strong`, `--muted`, `--accent`, `--accent-ink`, `--font-display`, `--font-mono` |
| Web fonts | `global.css:1–42` | Archivo / JetBrains Mono; `fonts.ready → measure` (403) re-measures after swap |
| Global reduced motion | `global.css:1303–1320` | Reinforces the component's reduced-motion block (217–229) and drives `behavior:'auto'` |
| Native scrollbar suppression | `ScrollRuler.astro:77–84` | Only while `data-ruler='on'`; removed automatically in other modes |
| Companion star logic | `BaseLayout.astro` star script + `StarCount.astro` | Deliberately separate; not referenced by the ruler (§6.9) |

**No `data-ruler-label` sources exist outside `SectionFrame.astro` and the hero**
(verified by repository-wide search). On the home page the groups are therefore:
`JuggyBob`, `The projects`, `Selected screens`, `About Ivan` — plus any
`SectionFrame` used on the other pages (`apps/index.astro`, `apps/[slug].astro`,
`404.astro`).

---

## 9. Visual / motion model (summary)

1. **Track:** 101 ticks fixed to document Y; track translated by `-scrollY + drift`;
   needle at `60 + progress·(vh−72)`. Alignment is exact (§6.4, proof).
2. **Needle fade-in** over first 3 %; **readout flip** at `ny > vh−26`.
3. **Odometer:** three 10-glyph columns, per-digit diffing, 280 ms slide.
4. **Velocity texture:** smoothed px/frame → `velNorm` → quadratic 180 px falloff →
   up to +60 % tick length, only in `on` mode.
5. **Letters:** per-section activation at the 45 % marker, staggered materialisation
   from a bottom queue to the section's tick, with leftward parabolic arc, −90°
   rotation and 41 % shrink; opacity-only CSS transition.
6. **Entrance cascade:** ticks 700–1700 ms stagger (10 ms apart), labels at 900 ms.

---

## 10. Bugs / defects / risks found (explicit)

All findings are read-only observations from the source; severity is visual/functional
impact, not build breakage. The component builds and runs — these are fidelity and
robustness issues.

### BUG-1 — Stale `lastY` / `velocity` when switching into `on` mode — **Medium**

- **Evidence:** `lastY` is seeded once at 261 and updated **only** inside the
  `if (root.dataset.ruler === 'on')` block at 357–361 (specifically 361).
  `setMode()` (252–254) does not reset it. In `off`/`static` modes the scroll
  listener (399) still drives `draw()`, but the block is skipped, so `lastY`
  stays at the page-load scroll position. If a `matchMedia` change (256–257) flips
  the mode to `on` after the user has scrolled, the first `on` frame computes
  `raw = (scrollY − lastY)/(1/60)` (359) with a large delta → `velocity` spikes →
  `velNorm` saturates at 1 (362) → every tick within 180 px stretches to 1.6×
  (367–368) for roughly 10–15 frames until the 0.25 smoother decays.
- **Proposed fix:** reset velocity state on mode change — add
  `lastY = window.scrollY; velocity = 0;` inside `setMode()`, or move
  `lastY = scrollY` to an unconditional line near the top of `draw()` and keep
  only the velocity computation gated.

### BUG-2 — Hard-coded 60 Hz frame delta — **Low–Medium**

- **Evidence:** `const dt = 1 / 60` (358) is used as elapsed time for velocity (359).
  On 120/144 Hz displays the rAF interval is ~8.3/6.9 ms, so the same real scroll speed
  yields ~2×/2.4× the computed velocity and `velNorm` (362, division by 3000)
  saturates far earlier; the tick stretch looks over-eager. The normalization constant
  is calibrated for 60 Hz only.
- **Proposed fix:** accept the rAF timestamp —
  `const draw = (t: number) => { … const dt = Math.min(0.1, (t − lastT)/1000 || 1/60); lastT = t; … }`
  — pass `t` through `requestAnimationFrame(draw)` (375); keep a `lastT` state.
  This also guards the first frame after a tab switch.

### BUG-3 — Inline tick transforms survive a runtime exit from `on` mode — **Low**

- **Evidence:** the velocity code writes `line.style.transform = scaleX(...)` (368).
  The `else` path for `static`/`off` (357 guard) never clears those
  inline styles. If a user toggles `prefers-reduced-motion` on at runtime (or
  `fine` stops matching), `setMode()` → `request()` → `draw()` skips
  the block and the last stretched `scaleX` stays on the ticks. The reduced-motion
  CSS (218–221) sets `animation:none; opacity:.45` but does **not** reset
  `transform`, and the global reduced-motion `!important` rules
  (`global.css:1305–1309`) override animation/transition durations, not the inline
  transform value.
- **Proposed fix:** in `setMode()` (or an explicit `else` at 371), loop
  `lines` and clear `line.style.transform = ''` (and reset letter opacities
  when leaving `on`).

### BUG-4 — Letter ride position uses `offsetTop` (offset-parent-relative) — **Low**

- **Evidence:** `tickY` uses `group.section.offsetTop / docH` (307).
  `offsetTop` is measured relative to `offsetParent`, not the document. It
  happens to equal the document offset today because `<main>` and `<body>` are
  static and the labelled sections (e.g. `.section` in `SectionFrame.astro`,
  `.hero` in `index.astro`) have no positioned ancestor between them and the
  body. Introducing any `position:relative/absolute` wrapper around the sections
  would silently misplace letters on the rail.
- **Proposed fix:** `group.section.getBoundingClientRect().top + window.scrollY` for a
  document-absolute top, independent of `offsetParent`.

### BUG-5 — `aria-controls="main"` references a non-scrollable element — **Low**

- **Evidence:** `aria-controls="main"` (22) resolves to `<main id="main">`
  (`BaseLayout.astro:99`), but the element that actually scrolls is the document/
  viewport; `<main>` itself has no `overflow` and is not a scroll container.
  For `role="scrollbar"`, `aria-controls` should identify the scrolled region.
- **Proposed fix:** point `aria-controls` at the actual scrolling element (e.g. add
  an `id` to `<body>` or the document scroll root), or, if the ARIA design
  permits, drop the reference and rely on `aria-label` + `aria-valuenow`.

### RISK-1 — Native scrollbar suppressed with no user override — **Low (UX/a11y risk)**

- **Evidence:** `html[data-ruler='on']` kills `scrollbar-width` and
  `::-webkit-scrollbar` (77–84). Any fine-pointer, non-reduced-motion user loses
  the native scrollbar. The custom rail is keyboard-operable and reduced-motion users
  keep the native bar, but there is no manual toggle. Acceptable by design, but worth
  noting for users who depend on the native bar for orientation.

### OBSERVATIONS (verified non-defects)

- **O-1:** `request()` is referenced inside the `matchMedia` change callbacks
  (256–257) before its `const` declaration (374). Not a TDZ error: callbacks only
  run after the module has finished executing synchronously.
- **O-2:** `data-ruler` on the div (17) and `data-tick` (32) /
  `data-ruler-digits` (43) hooks are unused by JS; harmless dead markup.
- **O-3:** the CSS entrance animation (116–117) temporarily overrides JS tick
  `transform` writes (368) due to cascade precedence; the stretch becomes visible
  only after the ~2.7 s stagger completes. Cosmetic, self-resolving.
- **O-4:** `measure()` setting `track.style.height` (270) cannot loop the
  `ResizeObserver` on `body` (401–402) because the rail is `position:fixed`
  and does not contribute to document flow.
- **O-5:** multiple local `span` constants (301, 335, 394) are function-scoped; no
  shadowing bug. `frame = 0` (263, 330) is a safe sentinel because rAF ids are ≥1.

**No build-breaking errors found.** The five findings are confined to motion fidelity
(BUG-1/2/3), layout robustness (BUG-4) and ARIA semantics (BUG-5).
