# 12 — Galaxy & Orbit (decorative hero animation)

**Scope of this document.** This note is a code-archaeology record of exactly two
source areas and their immediate collaborators:

- `src/components/Orbit.astro` — the static markup that instantiates the galaxy.
- The galaxy CSS block in `src/styles/global.css` (lines 620–686), plus the
  responsive overrides at 1217–1245 and the reduced-motion rule at 1303–1313.

Cross-file context (`src/data/projects.ts`, `src/pages/index.astro`) is included
only where it is required to explain the galaxy. All line numbers below are from
the files as they exist in this workspace at the time of writing. **Code is
truth:** where a design intent is inferred from a comment, it is labelled as
such; where the code contradicts a plausible intent, that is recorded in the
final "Bugs / defects / risks" section.

---

## 1. What the galaxy is, and what it is not

The galaxy is a **purely decorative, non-interactive, CSS-animated backdrop**
behind the "JUGGYBOB" hero wordmark on the home page. Its own source comment
states the intent (`global.css:620–621`):

> ArtCraft-inspired icon galaxy: icons are born behind the wordmark, spiral
> outward along dephased arms, stay upright, then wrap beyond the viewport.

Three properties make this unambiguous in code:

1. `<div class="galaxy" aria-hidden="true">` (`Orbit.astro:9`) removes the whole
   subtree from the accessibility tree. The images themselves also carry
   `alt=""` (`Orbit.astro:22`), the standard "decorative image" signal. There is
   no focusable element, no link, no button, no text in the subtree.
2. `.galaxy { pointer-events: none; }` (`global.css:626`) makes the layer
   transparent to hit-testing, so it can never intercept a click on the hero
   copy or buttons.
3. A repo-wide search for `galaxy` and `Orbit` across all `.astro`, `.ts`,
   `.js` and `.css` files under `src/` returns **only** the markup in
   `Orbit.astro`, the `import`/`<Orbit />` in `index.astro`, and the CSS
   rules in `global.css`. **There is no JavaScript of any kind driving the
   animation.** No `requestAnimationFrame`, no canvas, no WebGL, no observer,
   no resize handler, no state.

It is therefore accurate to call this a **CSS-only** effect: Astro renders a
static DOM once at build time, and the browser's animation engine does all the
work at runtime.

---

## 2. Orbit.astro — markup, line by line

### 2.1 Frontmatter (lines 1–7)

```astro
1  ---
2  import { projects } from '../data/projects';
3
4  const arms  = [0, 1, 2, 3, 4, 5];
5  const slots = [0, 1, 2, 3, 4, 5];
6  const delay = (arm: number, slot: number) => -(slot * 17.5 + arm * 13.3).toFixed(1);
7  ---
```

- **Line 2** imports the single source of truth for project data. Only the
  `icon` field of each project is consumed here (see §7.1).
- **Lines 4–5** define two six-element index arrays. They are used as the
  iteration sources for the two nested `.map` calls and are never mutated.
  Six arms × six slots = **36 icon instances** in the emitted DOM.
- **Line 6** is the phase-offset (stagger) function. Important precedence
  detail: member access binds tighter than unary minus, so the expression is
  `-((slot * 17.5 + arm * 13.3).toFixed(1))`. `.toFixed(1)` returns a
  **string**, which the unary minus then coerces back to a **number**; the
  result is always a negative numeric value. When interpolated into the inline
  `style` attributes it becomes a CSS time such as `-17.5s`, `-70s` or
  `-154s`. Whole-number results lose the trailing `.0` (e.g. `-70.0` →
  `-70`), which is still a valid CSS `<time>`.

### 2.2 The DOM tree (lines 9–38)

```
div.galaxy                         line 9   aria-hidden="true"
└── div.galaxy__rig                line 10
    └── div.galaxy__arm  ×6        line 13   style="--arm:<0..5>"
        └── div.galaxy__travel ×6  line 18   style="--delay:<phase>s"
            └── span.galaxy__upright ×6      line 19   style="--delay:<phase>s"
                └── img                        lines 20–27
    div.galaxy__scrim              line 37   (sibling of .galaxy__rig)
```

Key observations:

- **Six arms** are produced by `arms.map((arm) => ...)` at line 12. Each arm
  receives a custom property `--arm` via the inline style at line 13
  (`--arm:0` … `--arm:5`). CSS consumes this at `global.css:648` to rotate the
  arm by `var(--arm) * 60deg`, i.e. 0°, 60°, 120°, 180°, 240°, 300° — an even
  six-fold split of the full circle.
- **Six slots per arm** are produced by the nested `slots.map((slot) => ...)`
  at line 15. Every slot becomes a `.galaxy__travel` wrapper (line 18).
- **Project selection** happens at line 16:
  `const project = projects[(arm * 6 + slot) % projects.length];`
  With nine projects (`projects.ts:71`, nine `icon:` fields at 89, 139, 191,
  240, 287, 338, 386, 439, 491), `projects.length === 9`. The linear slot
  index `arm * 6 + slot` runs 0…35; modulo 9 makes the icon sequence repeat
  four times across the 36 instances. The exact mapping is:

  | arm | slot 0 | slot 1 | slot 2 | slot 3 | slot 4 | slot 5 |
  |-----|--------|--------|--------|--------|--------|--------|
  | 0 | ironpulse | calcsuite | discount-hunter | codescope | pixelforge | androidforge |
  | 1 | decouple-anything | repro-anything | polymath | ironpulse | calcsuite | discount-hunter |
  | 2 | codescope | pixelforge | androidforge | decouple-anything | repro-anything | polymath |
  | 3 | ironpulse | calcsuite | discount-hunter | codescope | pixelforge | androidforge |
  | 4 | decouple-anything | repro-anything | polymath | ironpulse | calcsuite | discount-hunter |
  | 5 | codescope | pixelforge | androidforge | decouple-anything | repro-anything | polymath |

  Consequence: although 36 `<img>` elements exist, only **nine distinct icon
  URLs** are referenced. The browser therefore fetches nine files, not
  thirty-six (subject to normal HTTP caching / deduplication).
- **Upright wrapper.** Inside every `.galaxy__travel` there is a
  `<span class="galaxy__upright">` (line 19). This is the element that will
  counter-rotate so the icon never appears to spin (see §3.5). The span is
  `display:block` (`global.css:658`), which matters because a span is inline
  by default and would otherwise ignore `width`/`height`.
- **The image** (lines 20–27) is deliberately minimal:
  - `src={project.icon}` (line 21) — an absolute path such as
    `/img/ironpulse/icon.png`, sourced from `projects.ts`.
  - `alt=""` (line 22) — decorative, consistent with the ancestor
    `aria-hidden="true"`.
  - `width="80" height="80"` (lines 23–24) — intrinsic size hints. Both the
    HTML attributes and CSS (`global.css:665–666`) agree on a 1:1 ratio; the
    attributes give the browser an aspect ratio before CSS loads, limiting
    layout shift.
  - `loading="eager"` (line 25) — the browser is told to fetch immediately
    rather than defer. See §6 and §9 for the performance implications.
  - `decoding="async"` (line 26) — decoding may happen off the main thread.
- **Scrim placement.** `<div class="galaxy__scrim"></div>` at line 37 is a
  **sibling of `.galaxy__rig`**, not a child. This is significant: the rig
  carries a `mask-image` (`global.css:639–640`); if the scrim were inside the
  rig it would be masked away too. As a sibling it applies an unmasked
  wash over the whole galaxy layer.
- No `class` is applied to individual icons, so no project-specific
  `.app-*` styling reaches them; they are presented identically.

### 2.3 The stagger — complete computed table

The function at line 6 yields, in seconds, for `--delay`:

| arm  slot | 0 | 1 | 2 | 3 | 4 | 5 |
|-----------|-----|-------|-------|-------|-------|--------|
| **0** | -0 | -17.5 | -35 | -52.5 | -70 | -87.5 |
| **1** | -13.3 | -30.8 | -48.3 | -65.8 | -83.3 | -100.8 |
| **2** | -26.6 | -44.1 | -61.6 | -79.1 | -96.6 | -114.1 |
| **3** | -39.9 | -57.4 | -74.9 | -92.4 | -109.9 | -127.4 |
| **4** | -53.2 | -70.7 | -88.2 | -105.7 | -123.2 | -140.7 |
| **5** | -66.5 | -84 | -101.5 | -119 | -136.5 | -154 |

Observations that follow directly from the numbers:

- The two coefficients are **17.5 s per slot** and **13.3 s per arm**. Because
  13.3 is not a multiple of 17.5, arms are offset from one another rather than
  duplicating the same phase — hence the comment's "dephased arms".
- The animation duration is **105 s** (`global.css:654` and 661). The largest
  magnitude, -154 s, exceeds one full cycle, so that icon begins the page at
  phase `154 mod 105 = 49 s` into its loop. Negative delays are legal CSS and
  simply start the animation pre-advanced; several instances begin
  mid-journey, which is what makes the field look already populated on first
  paint rather than empty.
- Within a single arm, consecutive slots are 17.5 s apart; over 105 s that is
  six evenly spaced positions (105 / 6 = 17.5). So each arm's six icons are
  distributed uniformly along its radial track.
- Both `.galaxy__travel` (line 18) and `.galaxy__upright` (line 19) receive
  **the same** `--delay` value, which is what keeps the outward spiral and the
  counter-rotation in lockstep (§3.5).

---

## 3. CSS galaxy architecture (global.css 620–686)

### 3.1 `.galaxy` — the viewport-filling stage (622–628)

```css
.galaxy { position:absolute; inset:0; overflow:hidden; pointer-events:none; z-index:0; }
```

- Absolutely positioned with `inset:0`, so it exactly covers its nearest
  positioned ancestor — `.hero` (`index.astro:14`, `global.css:607–610`,
  `position:relative; overflow:hidden`).
- `overflow:hidden` clips everything that spirals outside the hero box, which
  is essential because `--far` is a `vmax` unit far larger than the hero.
- `pointer-events:none` guarantees the backdrop is inert.
- `z-index:0` establishes a **stacking context**. See §3.7 for why this is the
  decisive detail in the wordmark/scrim layering.

### 3.2 `.galaxy__scrim` — the legibility wash (629–634)

```css
.galaxy__scrim {
  position:absolute;
  inset:-20% -30%;
  z-index:2;
  background: radial-gradient(ellipse 62% 68% at 50% 46%,
    color-mix(in srgb, var(--bg) 96%, transparent) 0%,
    color-mix(in srgb, var(--bg) 88%, transparent) 55%,
    transparent 85%);
}
```

- Oversized with `inset:-20% -30%` so the radial gradient's falloff is not
  visibly cut off at the box edges; the parent's `overflow:hidden` then crops
  it.
- The gradient is an **ellipse centred at 50% 46%**, i.e. just above the
  vertical centre — aligned with the wordmark. Its stops are expressed with
  `color-mix(in srgb, var(--bg) …, transparent)`, so the wash is the current
  background colour at 96% opacity in the middle, 88% at 55% radius, and fully
  transparent by 85%. This is what softly hides icons directly behind the
  wordmark and lets them become clearer toward the edges. Because it derives
  from `var(--bg)`, it follows both light (`global.css:47`) and dark
  (`global.css:76`) themes automatically.
- `z-index:2` is **relative to the `.galaxy` stacking context** (§3.1). It
  puts the scrim above the rig inside the galaxy, but *not* above the
  wordmark, which lives in a different stacking context at z-index 2 in the
  hero (§3.7). This is the intended arrangement: the scrim fades the icons,
  never the type.

### 3.3 `.galaxy__rig` — the masked track container (635–641)

```css
.galaxy__rig {
  position:absolute;
  inset:0;
  --far: -75vmax;
  mask-image: radial-gradient(ellipse 55% 38% at 50% 48%, transparent 40%, #000 80%);
  -webkit-mask-image: radial-gradient(ellipse 55% 38% at 50% 48%, transparent 40%, #000 80%);
}
```

- `--far: -75vmax` is the radial travel distance consumed by the spiral
  keyframe (`global.css:680`). `vmax` is the larger of viewport width/height,
  so the icons travel well beyond the hero and are then clipped. It is
  overridden to `-60vmax` on narrow screens (`global.css:1228`).
- The **radial mask** is the inverse of a vignette: `transparent 40%` means
  the inner 40% of the ellipse is fully hidden; `#000 80%` means full opacity
  by 80%. Combined with the spiral's start at the centre, this is the literal
  implementation of "icons are born behind the wordmark": while an icon is
  near the centre (and small, `scale(0.35)`) it is masked out; it fades into
  view only as it crosses roughly the 40–80% radius band.
- Both standard and `-webkit-` prefixed forms are declared for Safari
  compatibility.
- The rig is **not** given a `z-index`; it sits below the scrim by DOM order
  within the galaxy stacking context.

### 3.4 `.galaxy__arm` — six radial emitters (642–649)

```css
.galaxy__arm {
  position:absolute; left:50%; top:50%;
  width:0; height:0;
  transform: rotate(calc(var(--arm) * 60deg));
}
```

- Each arm is a **zero-sized point** pinned to the centre of the hero via
  `left:50%; top:50%`. It has no box of its own; it exists only to establish a
  rotated coordinate system.
- `transform: rotate(calc(var(--arm) * 60deg))` consumes the inline
  `--arm` from `Orbit.astro:13`. The six values 0…5 produce the six spokes at
  60° intervals. All descendants inherit this rotated frame, so a
  `translateY` inside an arm moves outward *along that arm's direction*.
- Because the arm is zero-sized and absolutely positioned, the containing
  block for its `.galaxy__travel` children is degenerate (see §5).

### 3.5 `.galaxy__travel` and `.galaxy__upright` — the two coupled animations (650–663)

```css
.galaxy__travel {
  position:absolute; left:0; top:0;
  animation: galaxy-spiral 105s linear infinite;
  animation-delay: var(--delay);
}
.galaxy__upright {
  display:block; width:4.5rem; height:4.5rem;
  animation: galaxy-upright 105s linear infinite;
  animation-delay: var(--delay);
}
```

- `.galaxy__travel` is the **outer animation**: it performs the spiral —
  rotation about the arm's origin, outward translation, scaling, opacity and
  blur. It is anchored at `left:0; top:0` of the zero-sized arm, i.e. exactly
  at the hero centre.
- `.galaxy__upright` is the **inner animation**: a counter-rotation of the
  same 105 s duration, same `linear` timing, same `--delay`. Because the
  outer rotation rotates the whole translated child, the inner element would
  otherwise tumble; rotating it back by the identical angle at the identical
  rate keeps every icon visually upright for the entire journey.
- `display:block` on the span (line 658) is required because `<span>` is
  inline by default and would ignore the explicit `width`/`height`.
- The default icon box is **4.5rem × 4.5rem** (72 px at the root 16 px size),
  overridden to 5rem at ≥640 px (line 1240) and 2.75rem at ≤639 px (line
  1229).
- The shared `105s linear infinite` on both elements is the synchronization
  contract: if either duration or delay were changed without the other, the
  icons would begin to rotate.

### 3.6 `.galaxy__upright img` — the icon itself (664–670)

```css
.galaxy__upright img {
  width:100%; height:100%;
  max-width:none;
  object-fit:contain;
  filter: drop-shadow(0 6px 14px rgba(0,0,0,0.28));
}
``

- Fills its 4.5rem/5rem/2.75rem wrapper exactly (`width:100%; height:100%`).
- `object-fit:contain` preserves the icon's aspect ratio within that box.
- `max-width:none` is a deliberate override — see §5.
- `drop-shadow` ties the icon visually to the same treatment used elsewhere
  in the design system (`.icon-tile img` at `global.css:776`,
  `.app-card__icon img` at 859, `.project-hero__icon` at 917). It is applied
  to the `<img>`, not the animating wrappers, so the animated `filter:blur`
  in the spiral keyframe does not fight it.

### 3.7 Keyframes

**`galaxy-spiral` (671–683):**

| stop | transform | opacity | filter |
|------|-----------|---------|--------|
| 0% | `rotate(0deg) translateY(0) scale(0.35)` | `0` | `blur(8px)` |
| 14% | *(unchanged — interpolated)* | *(unchanged)* | `blur(0)` |
| 15% | *(unchanged)* | `1` | *(unchanged)* |
| 100% | `rotate(360deg) translateY(var(--far)) scale(1)` | `1` | *(unchanged → blur(0))* |

- The icon is born small (`scale(0.35)`), centred, invisible and blurred.
- Over the first 14% of 105 s (~14.7 s) the blur resolves; by 15% (~15.75 s)
  it is fully opaque. In practice the radial mask (§3.3) means it is still
  hidden near the centre at that point and only becomes visible further out.
- By 100% it has completed a full turn and travelled `-75vmax` along the
  rotated arm, at full size. Since the animation is `infinite`, it wraps back
  to 0% — a hard reset that is hidden by the mask/clipping at the far end.
- Properties not restated at 100% (`filter`) retain their last declared
  keyframe value (`blur(0)`), i.e. icons are sharp for the rest of the cycle.

**`galaxy-upright` (684–686):**

```css
@keyframes galaxy-upright { to { transform: rotate(-360deg); } }
```

A single `to` keyframe; the implicit `from` is the element's underlying
transform (`none` ≡ 0°). It rotates exactly one negative turn per cycle,
mirroring the outer `rotate(0deg → 360deg)` and cancelling it.

### 3.8 z-index stacking versus the hero wordmark (687–716, 717–752)

The relevant chain is:

| element | rule | position | z-index | stacking context? |
|---------|------|----------|---------|-------------------|
| `.hero` | 607–610 | `relative` | auto | no (no z-index) |
| `.galaxy` | 622–628 | `absolute` | `0` | **yes** |
| `.galaxy__scrim` | 629–634 | `absolute` | `2` | yes (within galaxy) |
| `.hero-inner` | 611–619 | `relative` | auto | no |
| `.hero-wordmark` | 687–698 | `relative` | `2` | yes |
| `.hero-copy` | 717–722 | `relative` | `2` | yes |

Although `.galaxy__scrim` and `.hero-wordmark` both declare `z-index:2`,
they are **not** peers. The scrim's 2 is scoped inside the `.galaxy`
stacking context (z-index 0), so the entire galaxy — including its scrim —
paints below the wordmark and copy, which are z-index 2 in the hero/root
stacking context. This is the mechanism that makes the comment's claim
"icons are born behind the wordmark" literally true in paint order. Removing
`z-index:0` from `.galaxy` would flatten these contexts and allow the
scrim to paint over the type.

---

## 4. Why `max-width: none` on the galaxy images is required

The global reset at `global.css:138–143` applies to every image on the site:

```css
img, svg, video { display:block; max-width:100%; }   /* line 142 is the cap */
```

That rule exists to stop content images from overflowing their columns — a
sensible default for articles, cards and screenshots. It is actively
unhelpful inside the galaxy for three reasons:

1. **The intended size is defined by the wrapper, not by the image's own
   intrinsic size.** The chain `.galaxy__upright { width:4.5rem }` →
   `img { width:100%; height:100% }` means the icon's rendered size should be
   decided solely by the wrapper. A `max-width:100%` cap introduces a second,
   competing constraint. Due to the cascade, the author rule on
   `.galaxy__upright img` (`global.css:664`) already wins over the bare
   element selector at 138 — but only because `max-width:none` (line 667) is
   explicitly present. Without it, the global `max-width:100%` would apply.
2. **The containing block is degenerate.** `.galaxy__arm` is 0×0
   (`global.css:646–647`) and `.galaxy__travel` is `position:absolute;
   left:0; top:0` with no declared width (650–653). Its containing block is
   therefore the zero-width arm. A percentage `max-width` resolved against a
   0/auto-width chain is exactly the situation where the global cap can collapse
   an image toward zero width in engines that resolve the percentage against
   the containing block rather than the explicit `width:100%` box. The
   explicit `none` removes that ambiguity entirely.
3. **The intrinsic attributes are larger than the box.** The markup declares
   `width="80" height="80"` (`Orbit.astro:23–24`), i.e. an 80 px intrinsic
   size, while the wrapper is 72 px (or 44 px on mobile). The combination of
   `width:100%` + `max-width:100%` + an 80 px attribute is precisely the
   configuration in which a browser's "shrink to fit the containing block"
   behaviour can yield an icon smaller than the wrapper. `max-width:none`
   guarantees the icon fills the 72/80/44 px box that CSS declared.

In short: line 667 is a **defensive neutralization of a global rule** so that
the halo of icons renders at the exact designed size. It is a fragile coupling
— if the global reset is ever narrowed or removed, or if this one line is
dropped during refactoring, the galaxy icons silently shrink. See §9, risk R2.

---

## 5. Responsive behaviour

### 5.1 Below 1024 px — fade, dim (`global.css:1217–1222`)

```css
@media (max-width: 1023px) {
  .galaxy { mask-image: linear-gradient(to bottom, #000 0 38%, transparent 68%);
            -webkit-mask-image: linear-gradient(to bottom, #000 0 38%, transparent 68%); }
  .galaxy__upright img { opacity: 0.6; }
  /* tick adjustments at 1220–1221 are unrelated to the galaxy */
}
```

- A **second mask** is layered on `.galaxy` itself: opaque from 0–38%, fading
  to transparent by 68% vertically. This composes with the rig's radial mask
  (§3.3) — masks on ancestor and descendant both apply — so on smaller
  viewports the icons fade out toward the bottom of the hero.
- Icon images are dimmed to 60% opacity, keeping the wordmark dominant on
  smaller screens.

### 5.2 Below 640 px — three arms, shorter travel, smaller icons (`1223–1236`)

```css
@media (max-width: 639px) {
  .galaxy__arm:nth-child(n + 4) { display: none; }   /* 1227 */
  .galaxy__rig { --far: -60vmax; }                  /* 1228 */
  .galaxy__upright { width: 2.75rem; height: 2.75rem; } /* 1229 */
}
```

- `.galaxy__arm:nth-child(n + 4)` selects the fourth, fifth and sixth Arm
  elements (the arms are the only children of `.galaxy__rig`; the scrim is a
  sibling of the rig). Thus arms 3, 4 and 5 are hidden and only **three arms /
  18 visible icons** remain. Crucially, this is a *visual* reduction only:
  Astro still emits all 36 `<img>` elements and the browser still fetches
  them (see §9, risk R1).
- `--far` is reduced from `-75vmax` to `-60vmax` to suit the shorter
  viewport.
- The icon box shrinks from 4.5rem to 2.75rem (44 px).

### 5.3 At and above 640 px — larger icons (`1237–1245`)

`.galaxy__upright { width:5rem; height:5rem; }` at line 1240 restores a
larger 80 px icon box for tablet/desktop. Note the base rule at 659–660 is
4.5rem (72 px), so the size steps are 2.75rem → 4.5rem → 5rem.

### 5.4 Reduced motion — gone entirely (`1303–1313`)

```css
@media (prefers-reduced-motion: reduce) {
  /* global: animation-duration:0.01ms !important; animation-iteration-count:1 !important;
     transition-duration:0.01ms !important;  — lines 1305–1309 */
  .galaxy { display: none; }   /* line 1312 */
}
```

The generic reduced-motion rule would otherwise freeze the 105 s animations
at effectively their 0% frame (everything invisible, blurred, scaled down).
Rather than leave a half-rendered field, the galaxy is **removed from layout
altogether**. This also stops all 36 composited animations and the image
decoding work for users who opt out of motion — a genuinely good call. The
wordmark's own `wordmark-materialise` animation is similarly disabled at
line 1311.

---

## 6. ArtCraft inspiration, CSS-only rationale, and performance

### 6.1 Inspiration (evidence)

The only explicit statement of lineage is the comment at
`global.css:620–621`: "ArtCraft-inspired icon galaxy …". No other file
mentions ArtCraft. The design vocabulary matches the description: a central
origin, six dephased spiral arms, icons that start hidden/small and grow as
they travel outward, and a counter-rotation that keeps them upright — the
hallmarks of the ArtCraft-style icon galaxy. The implementation is an original
CSS rendering of that idea, not a copied asset or library.

### 6.2 Why CSS-only rather than WebGL / canvas / JS

The code supports several clear reasons:

- **Zero runtime dependencies.** The site's own header comment declares it
  "Static, dependency-free, no runtime third-party requests"
  (`global.css:5`). Adding Three.js/WebGL would break that promise and add a
  network request and a large bundle.
- **A Astro static build can emit it for free.** The markup is generated once
  at build time from `projects`; there is no hydration step, no client
  component, no event listener. A WebGL scene would require a client-side
  script, a render loop, resize handling and a WebGL context — none of which
  exist here.
- **The effect needs only affine transforms.** A spiral is just
  `rotate() + translateY() + scale()`; the uprightness is a second
  `rotate()`. These are exactly the properties browsers composite on the GPU
  and can animate declaratively. A shader would add cost without adding
  capability.
- **Accessibility and motion preferences are trivial.** With CSS,
  `aria-hidden`, `pointer-events:none` and a `prefers-reduced-motion`
  `display:none` are one-liners. A canvas/WebGL implementation would need
  manual equivalents (skip rendering, hide canvas, respect the media query).
- **Theme integration is automatic.** `color-mix(in srgb, var(--bg) …)`
  makes the scrim follow the light/dark theme with no JS.

### 6.3 Performance considerations

- **36 DOM `<img>` elements, 9 unique files.** Network cost is nine requests;
  decoding and compositing cost is 36 layers. All 36 are eagerly loaded
  (`Orbit.astro:25`), including the 18 hidden on mobile (§5.2).
- **72 concurrently animated elements.** Both the travel wrapper and the
  upright span animate `transform` for each of 36 instances, plus `opacity`
  and `filter` on the travel wrapper. Transform/opacity are compositor
  friendly; `filter:blur(8px)` at the start of each cycle (line 675) and 36
  `drop-shadow` filters (line 669) are the expensive parts.
- **Masks on two levels.** The rig's radial mask (639–640) and, below 1024 px,
  the galaxy's linear mask (1218) force the browser to composite masked
  layers; masks can disable some compositor fast paths.
- **Mitigations already present:** `decoding="async"` (line 26),
  `will-change` is *not* set on galaxy elements (so the browser decides),
  reduced-motion users get `display:none` (1312), and `.hero` clips
  overflow (609).
- **Steady state:** because the delays are spread over 105 s, only a handful
  of icons are in the blurred "birth" phase at any moment; the rest are sharp
  and merely translating — a relatively light continuous load.

---

## 7. Cross-file dependencies

### 7.1 `src/data/projects.ts` → `Orbit.astro`

- `projects` is declared at line 71 with nine entries. `Orbit.astro:2`
  imports it; `Orbit.astro:16` indexes it with `(arm * 6 + slot) %
  projects.length`.
- Only the `icon` field is consumed: declared in the `Project` interface at
  `projects.ts:44`, populated at lines 89, 139, 191, 240, 287, 338, 386, 439,
  491 with paths like `/img/ironpulse/icon.png`.
- **Coupling risk:** the galaxy hard-codes the arithmetic around a six-slot
  arm and relies on `projects.length`. If the project count changes, the icon
  mapping changes (but still wraps safely because of the modulo). If
  `projects.length` were ever 0, the modulo would yield `NaN` and `project`
  would be `undefined`, throwing on `project.icon` at build time.
- The same `projects` array is used on `index.astro:52` (icon grid), 63
  (app cards) and 70 (screens), so the galaxy icons stay in sync with the rest
  of the page automatically.

### 7.2 `src/styles/global.css` → `Orbit.astro`

- Every class in the markup (`galaxy`, `galaxy__rig`, `galaxy__arm`,
  `galaxy__travel`, `galaxy__upright`, `galaxy__scrim`) is defined only in
  `global.css`; `Orbit.astro` contains no `<style>` block. The component is
  therefore entirely dependent on the global stylesheet being loaded.
- The inline custom properties `--arm` (line 13) and `--delay` (lines 18–19)
  are the only data passed from markup to CSS.
- The global `img { max-width:100% }` reset (142) is the rule that
  `max-width:none` (667) must defeat (§4).
- The universal `border-radius: 0 !important` (118) has no visible effect on
  square icon images.

### 7.3 `src/pages/index.astro` → `Orbit.astro`

- Line 4 imports `Orbit`; line 15 mounts it as the **first child** of
  `<section class="hero">` (line 14), before `.hero-inner` (line 16). This
  order plus the z-index scheme (§3.8) is what places the galaxy behind the
  wordmark (line 17) and copy (line 22).
- `.hero` supplies the positioned, overflow-clipping containing block that
  `.galaxy { position:absolute; inset:0 }` relies on.
- `index.astro:17–20` builds the wordmark from `'JUGGYBOB'.split('')` with
  per-letter `--i` indices consumed by `wordmark-materialise`
  (`global.css:699–716`). This animation is a sibling effect, not part of the
  galaxy, but both are disabled together under reduced motion (1311–1312).

---

## 8. Summary of the animation contract (for maintainers)

1. Keep `Orbit.astro:4–6` (six arms, six slots, delay formula) and
   `global.css:654/661` (105 s) in sync — the 17.5 s slot spacing is exactly
   105 / 6.
2. Keep the `--delay` value identical on `.galaxy__travel` and
   `.galaxy__upright`; they must rotate by +360° and −360° in lockstep.
3. Keep `.galaxy` at `z-index:0` and the wordmark/copy at `z-index:2`; keep
   the scrim as a sibling of the rig, not a child.
4. Keep `max-width:none` on `.galaxy__upright img` while the global
   `img { max-width:100% }` exists.
5. Keep `.galaxy { display:none }` under `prefers-reduced-motion`.
6. Any change to icon count, `--far`, mask stops or the responsive breakpoints
   should be checked against §5 and §9.

---

## 9. Bugs / defects / risks found (explicit)

**Summary of correctness:** I found **no functional/logic bug that breaks the
effect** — the loops, the modulo wrap, the negative-delay arithmetic, the
upright counter-rotation, the stacking order and the reduced-motion handling
are all internally consistent and match the comments. Evidence: the delay
table in §2.3 has no unintended collisions; the 17.5 s slot spacing equals
105/6 exactly; `.galaxy__arm:nth-child(n+4)` correctly selects exactly the
last three of six arms; and a repo-wide search confirms no JS touches the
galaxy. The findings below are **performance and fragility risks**, each with
a concrete file:line location, a severity, and a proposed fix.

---

### R1 — 36 eager images, including 18 permanently hidden on mobile

- **Location:** `Orbit.astro:20–27` (all 36 `<img>`, especially
  `loading="eager"` at line 25) together with `global.css:1227`
  (`.galaxy__arm:nth-child(n+4) { display:none }`).
- **Severity:** Medium (performance / bandwidth on low-end devices).
- **Detail:** All 36 images are fetched eagerly at initial page load. Only
  nine URLs are distinct, so the network cost is nine requests — but nine icon
  files are fetched before LCP even though the galaxy is decorative,
  `aria-hidden`, heavily masked, and half of it is permanently
  `display:none` below 640 px. Because the instances sit inside the
  in-viewport hero, switching to `loading="lazy"` would not defer them.
- **Proposed fix:** Reduce the emitted DOM where the effect is hidden — e.g.
  generate only three arms when targeting small screens (server-side is not
  viewport-aware, so instead render fewer arms unconditionally and compensate
  with faster phase spacing), or defer mounting the galaxy until after LCP
  behind a small client script, or render the icons as a single CSS
  `background-image` sprite. At minimum, reconsider `eager`: the icons are
  not above-the-fold content in any meaningful sense.

### R2 — `max-width:none` is a fragile dependency on a global reset

- **Location:** `global.css:667` (`max-width:none`) vs `global.css:142`
  (`img, svg, video { … max-width:100% }`).
- **Severity:** Low (maintenance / silent visual regression).
- **Detail:** The galaxy's sizing is correct only because one local rule
  cancels one global rule. If a refactor removes line 667, or scopes the global
  reset differently, the icons silently shrink inside the zero-width
  arm/travel containing block (§4). There is no test or comment in
  `Orbit.astro` warning about this coupling.
- **Proposed fix:** Add a short comment at `global.css:667` explaining the
  dependency, or scope the global cap to content images (e.g.
  `.page img, .media-frame img { max-width:100% }`) so decorative layers are
  not caught by it in the first place.

### R3 — Hard-coded six-slot / nine-project arithmetic

- **Location:** `Orbit.astro:4–6` and `Orbit.astro:16`;
  `projects.ts:71` (nine items).
- **Severity:** Low (future content changes).
- **Detail:** The code assumes six slots, six arms and a non-empty `projects`.
  `(arm * 6 + slot) % projects.length` is safe for any *positive* length but
  throws at build time if the array is ever empty, and the visual rhythm
  (17.5 s = 105/6) is tied to the literal 6 in both files. Changing the number
  of slots without changing the 17.5 coefficient would break uniform
  spacing.
- **Proposed fix:** Derive the slot spacing from the animation duration
  (`105 / slots.length`) and guard the project lookup with a fallback, e.g.
  `projects[(arm * slots.length + slot) % projects.length] ?? projects[0]`.

### R4 — Layered masks can be expensive and are easy to over-constrain

- **Location:** `global.css:639–640` (rig radial mask) and `global.css:1218`
  (galaxy linear mask below 1024 px).
- **Severity:** Low (rendering cost / design intent ambiguity).
- **Detail:** Two masks compose on small screens. This is deliberate
  (bottom-fade on top of the centre vignette), but masks on a layer containing
  36 animated, filtered elements can be costly, and the two gradients use
  different centre points (50% 48% vs a vertical linear gradient) with no
  comment explaining the composition.
- **Proposed fix:** Document the composition in a comment next to line 1218,
  and consider replacing the double mask with a single gradient tuned per
  breakpoint if profiling shows a cost.

### R5 — The scrim's `z-index:2` is misleading without the stacking explanation

- **Location:** `global.css:632` vs `global.css:627` and `global.css:689`.
- **Severity:** Informational (no functional defect).
- **Detail:** A reader may expect `z-index:2` on the scrim to place it above
  the wordmark, which is also z-index 2. It does not: the scrim is confined to
  the `.galaxy` stacking context (line 627). The current behaviour is
  *correct* — the scrim must not dim the type — but the code gives no hint, so
  a well-meaning "fix" that removes `z-index:0` from `.galaxy` would invert
  the layering.
- **Proposed fix:** Add a comment at `global.css:627` or 632 noting that the
  scrim is scoped inside `.galaxy` and that the wordmark sits in a separate
  z-index-2 context.

---

*End of document. Source files read in full with line numbers:*
`src/components/Orbit.astro` (39 lines), `src/styles/global.css` (1320 lines),
`src/pages/index.astro` (119 lines), `src/data/projects.ts` (relevant declarations
at lines 44, 71, 89, 139, 191, 240, 287, 338, 386, 439, 491). No source file was
modified; this document is the only file written.*