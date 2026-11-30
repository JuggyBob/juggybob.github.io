# 11 — Content components

**Scope (read-only archaeology):** `src/components/SectionFrame.astro`, `src/components/FeatureGrid.astro`, `src/components/ShotGrid.astro`, `src/components/TerminalPanel.astro`, `src/components/FinalCta.astro`.

**Method:** every assigned file was read in full with line numbers; cross-file evidence was read from `src/data/projects.ts`, `src/data/site.ts`, `src/styles/global.css`, `src/components/ScrollRuler.astro`, `src/layouts/BaseLayout.astro`, `src/components/ProjectHero.astro`, `src/components/AppCard.astro`, `src/components/GetIt.astro`, `src/pages/index.astro`, `src/pages/apps/index.astro`, `src/pages/apps/[slug].astro`, and targeted `rg` searches. **Code is truth:** where the assigned brief and the code disagree, the code is documented and the discrepancy is recorded explicitly in Section 8.

---

## 1. `SectionFrame.astro` — the reusable section shell

### 1.1 Frontmatter contract (lines 1–10)

| Line | Declaration | Meaning |
|---|---|---|
| 2–7 | `interface Props { id?: string; index: string; label: string; note?: string; }` | `index` and `label` are **required**; `id` and `note` are optional. The component is "loose" about anchors but strict about the HUD label. |
| 9 | `const { id, index, label, note } = Astro.props;` | Plain destructure — no defaults, no validation. `id` stays `undefined` when omitted; Astro omits the attribute on the rendered `<section>` (line 12). |
| — | no `import` | The component is deliberately self-contained: it depends on no data module and no TypeScript types. |

### 1.2 Render tree (lines 12–26)

```
<section class="section" id={id} data-ruler-label={label}>   L12  outer, global .section border-top
└─ <div class="page section-shell">                          L13  centred 80rem rail + position:relative
   ├─ <span class="tick tick-half tick--tl" aria-hidden>     L14  top-left crosshair
   ├─ <span class="tick tick-half tick--tr" aria-hidden>     L15  top-right crosshair
   ├─ <div class="section-eyebrow">                          L16  STICKY HUD bar
   │  └─ <div class="page-pad section-eyebrow-inner">        L17  gutter padding
   │     ├─ <h2 class="hud-label text-muted">                L18  index / label
   │     │  ├─ <span class="text-faint">{index}</span>
   │     │  ├─ <span class="text-faint"> / </span>
   │     │  └─ {label}
   │     └─ {note && <p class="hud-label text-faint …">}     L19  optional note
   └─ <div class="section-body"><slot /></div>               L22–24  arbitrary content
```

Key ordering fact: the eyebrow (and therefore its `<h2>`) is **emitted before** the slot. Every heading in the slotted content is encountered by assistive tech and by the document outline *after* the section label heading.

### 1.3 `data-ruler-label`: the ScrollRuler hook (line 12)

- The **`label` prop is duplicated into a data attribute** on the `<section>`. The visible eyebrow text (line 18) and the ruler letters are therefore driven by the *same* string — they cannot drift.
- `ScrollRuler.astro:281` selects `document.querySelectorAll('[data-ruler-label]')`; `:282` reads `section.dataset.rulerLabel`, uppercases it, collapses whitespace and trims; `:286–293` creates one `<span class="ruler-letter">` per non-space character and groups them into a `.ruler__group`; `:303–326` (`paintLetters`) positions each group from `getBoundingClientRect()` and `offsetTop`.
- `ScrollRuler.astro:54` hosts the letters in `[data-ruler-letters]` with `aria-hidden="true"`, so the letters are decorative; the accessible text remains the `<h2>` on line 18.
- SectionFrame is the **primary producer** but not the only one: `src/pages/index.astro:14` puts `data-ruler-label="JuggyBob"` on the hero `<section>` directly. So the rail shows a hero group plus one group per SectionFrame.
- Practical consequence: a long `label` (e.g. `"Calculator Suite"`) produces 14 letters that all animate on the rail; a very long label would crowd the 60px-wide rail (`ScrollRuler.astro:59`). Current labels are short.
- `paintLetters` is gated on `root.dataset.ruler === 'on'` (`ScrollRuler.astro:300`); the letters are built unconditionally but hidden for coarse pointers / reduced motion (`ScrollRuler.astro:212–229`, `250–254`).
- The ruler s hardcoded `NAV_H = 48` (`ScrollRuler.astro:243`) must match `--nav-h: 3rem` (`global.css:68`, 16px root = 48px) for the rail and the eyebrow to park at the same height. They match.

### 1.4 Sticky eyebrow as `<h2>` (lines 16–21, 33–40)

- `.section-eyebrow { position: sticky; top: var(--nav-h); z-index: 30; }` (lines 34–36). It parks **immediately below** the site nav, which is itself `position: sticky; top: 0; z-index: 50` (`global.css:474–483`).
- The sticky **containing block is `.section-shell`**, because `.section-shell { position: relative; }` (line 30). Therefore the bar sticks only for the lifetime of its own section and is released at the section s bottom — it does not float over unrelated sections. This is the mechanism that makes each `index / label` pair act as a true section header while scrolling.
- `z-index: 30` is intentionally below `SiteNav` (50) and `ScrollRuler` (40, `ScrollRuler.astro:61`): the nav and the right-hand instrument always win the stacking contest.
- The `<h2>` on line 18 is a **HUD label, not a prose title**: `hud-label` (`global.css:218–224`) makes it 11px JetBrains Mono, 0.15em tracking, uppercase; `text-muted` (`global.css:225–227`) gives it `var(--muted)`. The `index` and the `" / "` separator are separately wrapped in `text-faint` so the number reads dimmer than the label. Because it is an `<h2>`, it supplies the section-level heading into which `<h3>` card/feature titles nest — see §6.
- The optional `note` (line 19) is a sibling `<p>`, not part of the heading text. It is hidden below 640px (lines 48–53) and revealed at `min-width: 640px`, so the sticky bar stays compact on phones.

### 1.5 Hairline rules and ticks (lines 14–15, 37; global.css 382–385, 401–443)

- **Rules:** the outer `<section>` gets `border-top: 1px solid var(--line)` from `.section` (`global.css:382–385`). The eyebrow adds `border-block: 1px solid var(--line)` (line 37) — a rule above *and* below the sticky bar. `.page` adds `border-inline: 1px solid var(--line)` (`global.css:374–378`), so the section reads as a bordered instrument panel with a vertical rule on each side. `--line` is theme-aware: `rgba(16,16,20,0.16)` light (`global.css:54`), `rgba(242,241,238,0.15)` dark (`global.css:83`).
- **Ticks:** `.tick` is an 11×11px crosshair drawn by `::before` (1px vertical) and `::after` (1px horizontal) in `var(--line-strong)` (`global.css:401–424`). `.tick-half::before { top: 5px; }` (`global.css:425–427`) truncates the vertical stroke to its lower half — hence "half tick". `.tick--tl { top:-5px; left:-6px }` and `.tick--tr { top:-5px; right:-5px }` (`global.css:428–435`) place them just outside the top corners of `.section-shell`. Responsive nudges: at `max-width:1023px` they move to `left/right: 0` (`global.css:1220–1221`); at `min-width:1024px` to `left/right: 6px` (`global.css:1264–1265`). Both are `aria-hidden="true"` (lines 14–15) — pure chrome.
- Net effect: every section opens with a double-hairline header and two registration marks, matching the "precision instrument catalog" design statement at `global.css:1–6`.

### 1.6 `page-pad` inner and `section-body` slot (lines 13, 17, 22–24)

- `<div class="page section-shell">` (line 13): `.page` supplies `margin-inline:auto; max-width: var(--page)` (80rem, `global.css:69,374–378`); `.section-shell` re-declares `max-width: var(--page)` (line 31) and adds positioning. The duplicate max-width is harmless.
- `<div class="page-pad section-eyebrow-inner">` (line 17): `.page-pad` contributes `padding-inline: var(--gutter)` (`global.css:379–381`; 1.25rem <640px, 1.5rem 640–1023px, 2rem ≥640px per `global.css:1224, 70, 1238`), while `.section-eyebrow-inner` (lines 41–47) adds `display:flex; align-items:center; justify-content:space-between; gap:1rem; padding-block:0.75rem` — index/label left, note right.
- `<div class="section-body"><slot /></div>` (lines 22–24): `.section-body` (`global.css:386–389`) adds `padding-block: clamp(3.5rem, 7vw, 6rem)` and `padding-inline: var(--gutter)`. This is the single insertion point for all content components (FeatureGrid, ShotGrid, FinalCta, ProjectHero, GetIt, FamilyGrid, ad-hoc grids).

### 1.7 Sticky background: 90% opacity and why (lines 38–39)

```css
background: color-mix(in srgb, var(--bg) 90%, transparent);
backdrop-filter: blur(10px);
```

- `color-mix(in srgb, var(--bg) 90%, transparent)` resolves to the theme background at **90% alpha** (`#f2f1ee` light / `#121316` dark, `global.css:47,76`). It is not a hard-coded colour, so the frosted bar follows the user s theme (`BaseLayout.astro:72–84` can flip `data-theme`).
- **Why 90%, not 100%:** the design language is translucent HUD chrome. A fully opaque bar would look like a solid banner and sever the hairline grid; at 90% the page colour and its rules remain faintly perceptible, preserving the instrument-panel illusion.
- **Why the blur:** 10% transparency alone would let scrolling body text show through and compete with the 11px label. `backdrop-filter: blur(10px)` frosts whatever is beneath, so the HUD text stays legible without needing a solid fill. `SiteNav` uses the same recipe at 95% + blur(12px) (`global.css:481–482`); the eyebrow is intentionally a little more transparent than the nav.
- Stacking is deliberately subordinate (§1.4): 30 < ruler 40 < nav 50.

### 1.8 Call sites (verified by `rg`)

| File:line | id | index | label | note |
|---|---|---|---|---|
| `index.astro:42` | `projects` | `01` | The projects | Nine projects · one maintainer |
| `index.astro:67` | `screens` | `02` | Selected screens | Genuine captures |
| `index.astro:92` | `about` | `03` | About Ivan | JuggyBob is the alias |
| `index.astro:116` | `start` | `04` | Start exploring | Free to explore |
| `apps/index.astro:14` | — | `00` | Project index | projects.length projects (dynamic) |
| `apps/index.astro:28` | — | `01` | By category | Android · Windows · developer tools |
| `apps/index.astro:36` | — | `02` | Start exploring | Free to explore |
| `apps/[slug].astro:28` | — | `project.index` | `project.name` | `project.category` |
| `apps/[slug].astro:32` | — | index+1 | Highlights | `project.status` |
| `apps/[slug].astro:36` | — | index+2 | Screens | `screenNote` |
| `apps/[slug].astro:46` | `get-it` | index+3 | Get it | `project.platforms` |
| `apps/[slug].astro:50` | — | index+4 | The others | Eight more projects |
| `apps/[slug].astro:58` | — | index+5 | Explore | Free to explore |

Anchor integrity check: the **only** in-page hash links are `/#about` (`index.astro:37`) and `#get-it` (`ProjectHero.astro:27`); both targets exist (table rows 3 and 10). No other SectionFrame is passed an `id`, so there are no dangling hash links.

---

## 2. `FeatureGrid.astro` — feature cells as an ordered list

### 2.1 Frontmatter (lines 1–5)

- `:2` `import type { Feature } from '../data/projects';` — **type-only** import; zero runtime cost, no data coupling beyond the shape `{ title: string; body: string }` defined at `projects.ts:21–24`.
- `:4` `const { features } = Astro.props as { features: Feature[] };` — there is **no `interface Props`**; the cast is the contract. Only call site is `apps/[slug].astro:33` with `project.features`, so the cast is safe in practice. There is no default and no `.length` guard; an undefined `features` would throw at `:9` on `.map`.
- Model data: all nine projects define 6 features each (e.g. `projects.ts:104–111` IronPulse, `:495–505` Polymath), giving a uniform 3×2 grid on desktop.

### 2.2 Rendering (lines 7–20)

```
<ol class="feature-grid" data-reveal-group>              L7
  {features.map((feature, index) => (                    L9
    <li class="feature-cell" data-reveal>                L10
      <div class="feature-cell__top">                    L11
        <span aria-hidden="true"></span>                 L12  empty flex spacer
        <span class="hud-label text-faint">01…</span>    L13  2-digit index
      </div>
      <h3>{feature.title}</h3>                           L15
      <p>{feature.body}</p>                              L16
    </li>
  ))}
</ol>
```

- Using `<ol>`/`<li>` rather than `<div>` is significant: the features are a **meaningful ordered sequence**, and the visible 01–06 indices (line 13) mirror the list semantics for sighted users. `global.css:155–159` strips default list markers/padding, so the visual order comes entirely from the HUD numbers.
- `<h3>` (line 15) is the feature title; `<p>` (line 16) is the body, coloured `var(--muted)` at 0.9375rem with `margin-top: 0.5rem` (`global.css:998–1002`), and `.feature-cell h3 { margin-top: 2rem }` (`global.css:995–997`) creates the generous gap below the index row.
- Every cell carries `data-reveal` (line 10); the list carries `data-reveal-group` (line 7). `BaseLayout.astro:105` selects only `[data-reveal]`, so the observer animates each `<li>` individually with `index % 6 * 45ms` stagger (`BaseLayout.astro:117–120`). With 6 features the stagger runs 0/45/90/135/180/225ms.

### 2.3 Icons/index and tone tokens

- **"Icon" is a spacer, not an asset.** Line 12 is `<span aria-hidden="true"></span>` — empty, with **no class and no CSS rule of its own**. The only related selector is `.feature-cell__top { display:flex; align-items:center; justify-content:space-between; }` (`global.css:990–994`). Its functional role is to occupy the left flex slot so `justify-content: space-between` pushes the index to the right edge. It is `aria-hidden`, so screen readers ignore it. No `project.icon` is used here — icons live in `AppCard`, `Orbit`, and `ProjectHero`.
- **Index token:** `String(index + 1).padStart(2, '0')` → `01`…`06`, styled `hud-label text-faint` (11px mono, uppercase, 0.15em, `var(--faint)`: `global.css:218–224, 228–230`).
- **Tone tokens:** deliberately neutral. No `app-${slug}` class and no `--app`/`--app-ink` custom property (contrast `AppCard.astro` which uses the per-project class and `global.css:93–112`). The palette is `--line` for the top border (`global.css:988`), `--bg` inherited, `--muted`/`--faint` for text, `--page`/`--gutter` inherited from the enclosing SectionFrame. The result reads as catalog instrumentation rather than per-project branding.
- **Grid:** `.feature-grid { display:grid; gap:1px }` (`global.css:982–985`); `.feature-grid { grid-template-columns: repeat(3, minmax(0,1fr)) }` at `min-width:640px` (`global.css:1243`). Below 640px it is a single column. Each cell has `border-top: 1px solid var(--line)` and `padding: 1.5rem` (`global.css:986–989`).
- **Hand-authored sibling:** `apps/index.astro:29–33` reuses the same `feature-grid`/`feature-cell`/`data-reveal` classes but writes cells by hand, using `<p class="hud-label text-faint">Android</p>` in place of FeatureGrid s empty spacer + number. This is the closest thing to a "category icon" in this layout.

---

## 3. `ShotGrid.astro` — screenshot figures and layout arithmetic

### 3.1 Frontmatter (lines 1–7)

```ts
import type { Shot } from '../data/projects';                 // :2
import { isPortraitShot } from '../data/projects';            // :3  runtime helper
const { shots, start = 2 } = Astro.props as { shots: Shot[]; start?: number };  // :5
const wideFirst = shots.length > 2 && !isPortraitShot(shots[0].src);           // :6
```

- `Shot` is `{ src; alt; caption }` (`projects.ts:15–19`).
- `start = 2` is the **default numbering offset**: the project hero is implicitly figure 01 (see `ProjectHero.astro:79` which literally prints `01`), so grid figures continue at 02. `apps/[slug].astro:18` computes `screenNote` from `project.shots.length + 1` (hero + shots) — consistent with `start=2`. No call site overrides `start`.
- `isPortraitShot` (`projects.ts:536–538`) is a path regex: `/\/img\/(ironpulse|calcsuite|discounthunter)\//`. All shots of those three Android apps are therefore "portrait"; every other project s shots are landscape.
- `wideFirst` requires **more than two shots** and a **non-portrait first shot**. Reason: with exactly two shots a wide first would strand the second in a half-empty row; with portrait captures a 9:20 frame should never be stretched across two columns.

### 3.2 The two layout modifiers (line 14)

The `class` template string is the whole layout algorithm:

```
shot-figure
  + (index === 0 && wideFirst) || shots.length === 1  → 'shot-figure--wide'
  + index === shots.length - 1 && wideFirst && (shots.length - 1) % 2 === 1
                                                      → 'shot-figure--full'
```

Both classes resolve to `grid-column: 1 / -1` (`global.css:1049–1052`).

- **Wide first:** figure 01 consumes a full row when there are ≥3 landscape shots. Remaining shots then pair up in the 2-column grid (`global.css:1244`, `min-width:640px`).
- **Full trailing:** `(shots.length - 1) % 2 === 1` means `shots.length` is **even**. After the wide first has taken a whole row, an even total leaves an **odd** remainder, which would end in a lone half-width figure; promoting the last figure to full width closes the grid cleanly. Example: AndroidForge has 4 landscape shots (`projects.ts:344–349`) → wide 01, pair 02–03, full 04.
- **Single shot:** `shots.length === 1` forces `--wide` (Decouple Anything and Repro Anything each have one shot, `projects.ts:392–394, 445–447`).
- Worked parity table for the real data:

| Project | Shots | Portrait? | wideFirst | Grid result |
|---|---|---|---|---|
| IronPulse | 7 | yes | false | 3 pairs + **lone half-width 7th** (see Bug B1) |
| Calculator Suite | 8 | yes | false | 4 pairs |
| Discount Hunter | 6 | yes | false | 3 pairs |
| CodeScope | 3 | no | true | wide + pair |
| PixelForge | 7 | no | true | wide + 3 pairs |
| AndroidForge | 4 | no | true | wide + pair + full |
| Decouple Anything | 1 | no | false | single wide (via `length === 1`) |
| Repro Anything | 1 | no | false | single wide |
| Polymath | 0 | — | — | ShotGrid not rendered; `apps/[slug].astro:38–43` prints the "no graphical interface" paragraph |

### 3.3 Per-shot figure markup (lines 15–38)

```
<figure class="shot-figure …" data-reveal>                    L14
  <div class="shot-figure__head">                            L15–18
    <p class="hud-label text-muted">Screenshot</p>           L16  literal word
    <p class="hud-label text-faint">02</p>                   L17  index + start
  </div>
  <div class="shot-figure__frame">                           L19
    <a href={shot.src} target="_blank" rel="noopener noreferrer"
       aria-label={Open full size: caption}>                  L20
      <div class="media-frame …portrait?">                    L21
        <img src alt width height loading="lazy" decoding="async" />  L22–29
        <span class="shot-figure__full">Full size ↗</span>    L30
      </div>
    </a>
  </div>
  <figcaption class="shot-figure__caption">                  L34–37
    <span class="hud-label text-muted">{shot.caption}</span>  L35
    <span class="hud-label text-faint">02</span>              L36
  </figcaption>
</figure>
```

- **Head:** the left label is the literal string `Screenshot` (line 16), not the project name — unlike `index.astro:73` which uses `project.category` in its hand-built screen grid. The right label repeats the same 2-digit number printed in the caption (lines 17 and 36); this is intentional HUD symmetry, not a numbering error. `.shot-figure__head` has a bottom hairline and `0.625rem 1.5rem` padding (`global.css:1010–1017`).
- **Caption:** `<figcaption>` uses `shot.caption` from `projects.ts` (e.g. `'Workout · supersets, warm-ups and RIR/RPE'`, `projects.ts:97`), with the number on the right; `global.css:1042–1048` makes it a space-between flex row.
- **Frame:** `.shot-figure__frame { border-bottom: 1px solid var(--line) }` (`global.css:1018–1020`). The anchor wraps the entire media frame, so the caption text is not part of the link.
- **Image dimensions:** `vector = src.endsWith('.svg') || src.endsWith('.gif')` (line 12) switches intrinsic hints from `1400×875` (16:10) to `720×405` (16:9) (lines 25–26). CSS overrides both: `.media-frame img { width:100%; height:100%; object-fit:cover; transition: transform 500ms var(--ease) }` (`global.css:459–464`). `loading="lazy"` and `decoding="async"` (lines 27–28) keep the long galleries cheap; `alt={shot.alt}` (line 24) comes from the data and is never empty in the current set.
- **Portrait class:** line 21 adds `media-frame--portrait` via `isPortraitShot`. Global `.media-frame { aspect-ratio: 16/10 }` (`global.css:453–458`); `.media-frame--portrait { aspect-ratio: 9/20 }` (`:468–470`). Note the app-card override `.app-card__shot.media-frame--portrait { aspect-ratio:4/5 }` (`:471`) does **not** apply here, so ShotGrid renders true tall phone frames.
- **Full-size link:** the `aria-label` (line 20) overrides the link s visible contents with an explicit action + caption; `target="_blank" rel="noopener noreferrer"` opens the raw asset safely. `.shot-figure__full` (line 30) is absolutely positioned bottom-right inside `.media-frame`, at 80% `--bg` + `blur(6px)`, opacity 0 by default and revealed on `:hover`/`:focus-visible` of the anchor (`global.css:1024–1041`). The image itself scales to 1.015 on hover/focus (`global.css:1288–1289`, disabled under reduced motion at `:1317–1318`). Keyboard parity is explicitly preserved.
- **Reveal:** wrapper has `data-reveal-group` (line 9), each figure `data-reveal` (line 14) — see §7.3 for the fact that the group attribute is currently inert.

---

## 4. `TerminalPanel.astro` — the "no graphical interface" hero

### 4.1 Contract and branch (lines 1–6)

- `:2` `import type { Project } from '../data/projects';` (shape at `projects.ts:32–66`, notably `terminal?: string[]` at `:64`).
- `:4` `const { project } = Astro.props as { project: Project };`
- `:5` `const useTerminal = Boolean(project.terminal?.length);` — optional chaining means a missing `terminal` is fine; an empty array is treated as "no terminal".

### 4.2 Structure (lines 8–30)

```
<figure class="terminal" data-reveal>                         L8
  <div class="terminal__bar hud-label text-faint">           L9–12
    <span>shell | <project name lowercased></span>           L10
    <span>local | capture</span>                             L11
  </div>
  {useTerminal
    ? <pre>{project.terminal!.join('\n')}</pre>              L15
    : <img src hero … 1400×800 lazy async />                  L17–24
  }
  <figcaption class="hud-label text-faint"
    style="padding:0.75rem 1rem;border-top:1px solid var(--line)">  L27
    {useTerminal
      ? 'A representative local command sequence. No graphical interface.'
      : 'Genuine captured output from the project.'}          L28
  </figcaption>
</figure>
```

- **Labels:** the bar is a two-cell HUD strip — left `shell` right `local` in terminal mode, or `project.name.toLowerCase()` right `capture` in image mode (lines 10–11). `.terminal__bar` is a space-between flex with a bottom hairline (`global.css:1057–1062`). The wording mirrors `hud-label` typography and the rest of the catalog.
- **Terminal mode:** `<pre>` renders the command lines joined with real newlines; `.terminal pre { overflow-x:auto; padding:1.25rem; font-family: var(--font-mono); font-size:0.8125rem; line-height:1.7; color: var(--ink) }` (`global.css:1063–1070`). Astro escapes interpolated text by default, so the `<qa-runner>` placeholder in `projects.ts:520` is emitted as `&lt;qa-runner&gt;` and displays literally — no HTML injection. The non-null assertion at line 15 is justified by the `useTerminal` guard on line 5.
- **Image fallback:** `width="1400" height="800"` (lines 20–21) are intrinsic hints only; `.terminal img { width:100%; height:auto }` (`global.css:1071–1075`) determines the rendered size.
- **Caption:** an inline `style` (line 27) rather than a class; it repeats `padding`/`border-top` that `.terminal__bar` already uses. The text (line 28) makes an explicit honesty claim ("representative", "No graphical interface") that matches `projects.ts:525` (`note`) and the screens-section fallback at `apps/[slug].astro:41` ("This project has no graphical interface; the command sequence above is shown in the hero.").

### 4.3 Why it is used in hero/screens

- `ProjectHero.astro:55–87` branches on `project.shots.length`: projects with screenshots get a `<figure class="project-hero__figure">` with the hero image; projects with **no** shots get `<div class="project-hero__terminal" data-reveal><TerminalPanel project={project} /></div>` (lines 83–85). The wrapper is capped at `max-width:32rem` and centred (`ProjectHero.astro:91–95`), so a text panel occupies the visual slot that a screenshot would otherwise fill.
- In the real dataset the **only** project with `shots: []` is Polymath (`projects.ts:497`), and it **has** a `terminal` array (`:515–524`). Therefore today the terminal branch always renders and the image branch is unreachable. It is defensive for a future CLI project that supplies a hero capture but no gallery.
- This is exactly the CLI/harness representation the brief asks about: rather than fabricate a GUI screenshot, the site prints a representative local command sequence ("start any OpenAI-compatible local server", "run a suite against it", "repair fixtures are graded by their language scorer") inside a terminal-styled figure, and the caption disclaims any graphical interface.
- `data-reveal` on the `<figure>` (line 8) ties it into the BaseLayout observer; there is no `data-reveal-group` here.

---

## 5. `FinalCta.astro` — closing call to action

### 5.1 Contract (lines 1–3)

- `:2` `import { site } from '../data/site';` — the only runtime import; `site.github` is `'https://github.com/JuggyBob'` (`site.ts:8`).
- **There is no Props interface, no destructure, and no `note` prop.** The component is prop-less. The brief s phrase "note prop" refers to the **wrapping SectionFrame**: each call site passes `note="Free to explore"` to SectionFrame (`index.astro:116`, `apps/index.astro:36`, `apps/[slug].astro:58`), which renders it in the sticky eyebrow (`SectionFrame.astro:19`). FinalCta itself renders its own fixed kicker on line 6. See Bug B2.

### 5.2 Content and links (lines 5–13)

| Line | Element | Detail |
|---|---|---|
| 5 | `<div class="final-cta">` | Plain div — section semantics come from the parent SectionFrame. No `data-reveal`. |
| 6 | `<p class="hud-label text-faint">Independent software · Free to explore</p>` | Small mono kicker echoing the SectionFrame note. |
| 7 | `<h2 class="font-display">Nine projects. One maintainer. <em class="font-serif">Plenty</em> to explore.</h2>` | Display heading; `font-serif` (`global.css:188–192`) italicises "Plenty" for the editorial accent. |
| 8 | `<p class="lede" style="margin-inline:auto">I am Ivan, building and shipping under the name JuggyBob…</p>` | `.lede` (`global.css:236–241`) is 1–1.125rem `var(--muted)`, max 42rem; the inline auto margin is redundant with `.final-cta p` (`global.css:1163–1166`). |
| 9 | inline-style flex row | `display:flex; flex-wrap:wrap; gap:0.75rem; justify-content:center; margin-top:2rem`. |
| 10 | `<a class="btn btn--primary hud-label" href="/apps/">Browse the projects</a>` | Internal primary action; `.btn--primary` uses inverted bg/fg (`global.css:266–275`). |
| 11 | `<a class="btn btn--secondary hud-label" href={site.github} target="_blank" rel="noopener noreferrer">Follow on GitHub</a>` | External secondary action, safely opened; `.btn--secondary` uses `var(--bg)` + `1px var(--btn-line)` border (`global.css:290–300`). |

Both links inherit `.btn` (`global.css:244–260`): inline-flex, 3rem min height, 11px mono uppercase, `width:fit-content`, hover/active feedback, and a visible `:focus-visible` outline from the global rule (`:164–167`).

### 5.3 Centering mechanism

Three cooperating rules:

1. `.final-cta { padding-block: clamp(4rem, 9vw, 7rem); text-align: center; }` (`global.css:1154–1157`) — centres inline content and gives the closing panel generous vertical air.
2. `.final-cta h2 { margin: 1.5rem auto 0; max-width: 52rem; font-size: clamp(2.25rem, 6vw, 4.5rem); }` and `.final-cta p { margin: 1.5rem auto 0; max-width: 36rem; }` (`global.css:1158–1166`) — auto margins centre the capped-width blocks. The `.final-cta h2` selector (specificity 0,1,1) correctly overrides the bare `h2` font-size (`global.css:207–209`).
3. The button row s inline `justify-content:center` (`FinalCta.astro:9`) centres the flex children and lets them wrap on narrow screens.

Call sites are always inside a SectionFrame, so the centred panel sits in `.section-body` (`global.css:386–389`) with its own gutter. No layout CSS lives inside FinalCta.astro.

---

## 6. Heading hierarchy: why the `<h2>` eyebrows make `<h3>` titles valid

The site-wide outline is built from three levels:

1. **`<h1>` — page title, exactly once per page.** `index.astro:23` (hero), `apps/index.astro:17` (project index), `ProjectHero.astro:20` (each project detail page).
2. **`<h2>` — section headings.** Every `SectionFrame` emits one at `SectionFrame.astro:18` (`index / label`). This is the *structural* section heading; additional prose `<h2>`s appear in slot content (`index.astro:45, 96, 102`; `apps/[slug].astro:52`) and `FinalCta.astro:7`.
3. **`<h3>` — card/feature titles nested under those `<h2>`s.** `FeatureGrid.astro:15`, `AppCard.astro:43`, `GetIt.astro:45`, and the hand-written category cells at `apps/index.astro:30–32`.

Because the eyebrow `<h2>` precedes the slot in the DOM (`SectionFrame.astro:16–24`), the sequence on a typical detail-page section is:

```
h2 "01 / IronPulse"   ← SectionFrame eyebrow
  h1 project title    ← ProjectHero (page's single h1)
h2 "02 / Highlights"  ← SectionFrame eyebrow
  h3 Workout logging
  h3 Routines and schedules
  … (6 FeatureGrid h3s)
h2 "03 / Screens"     ← SectionFrame eyebrow
  (figures have no headings — only <p class="hud-label">)
h2 "05 / The others"  ← SectionFrame eyebrow
  h2 "More from the catalogue."  ← slot prose h2
  (FamilyGrid / AppCard h3s)
h2 "06 / Explore"     ← SectionFrame eyebrow
  h2 "Nine projects. One maintainer…" ← FinalCta h2
```

Consequences:

- The six `<h3>` feature titles and the nine `<h3>` AppCard names are **never orphaned**: each has an enclosing `<h2>` in the outline. This is the direct answer to "how h2 eyebrows make h3 card/feature titles valid".
- A `<figure>` is not a heading region, so ShotGrid s `"Screenshot"` labels (`<p>`, line 16) do not disturb the outline.
- Global typography (`global.css:193–214`) gives `h2` `clamp(2rem,4.2vw,3.75rem)` but `.hud-label` on the eyebrow overrides the visual size to 11px mono; the hierarchy is therefore **semantic only**, not visual. Screen-reader heading navigation sees a proper section heading even though the bar looks like a label.
- Nuances (not failures) are recorded as B10 in §8: some sections contain two sibling `<h2>`s (eyebrow + slot title), and on `apps/index.astro` / `apps/[slug].astro` an `<h1>` appears *after* an eyebrow `<h2>` in DOM order. Heading levels never skip upward, and axe-core s `heading-order` check only flags upward jumps larger than one, so this is a clarity concern rather than a WCAG violation.

---

## 7. Cross-file dependency map

### 7.1 `src/data/projects.ts`

- Supplies the **types** used by three assigned components: `Feature` (`:21–24` → FeatureGrid), `Shot` (`:15–19` → ShotGrid), `Project` (`:32–66` → TerminalPanel).
- Supplies the **runtime helper** `isPortraitShot` (`:536–538`) used by ShotGrid (`:3, 6, 21`); also used by `ProjectHero.astro:3,62` and `index.astro:9,71,77`. The regex is path-based, not aspect-ratio-based — adding a portrait app outside the three hard-coded slug prefixes will silently render it in a 16:10 frame.
- Supplies the **data** rendered by the callers: `project.features` (`apps/[slug].astro:33`), `project.shots` (`:39`), `project.terminal` / `project.hero` (via ProjectHero → TerminalPanel), `project.index/name/category/status/platforms` (SectionFrame props), `project.slug` (used for the per-project tone token class in `apps/[slug].astro:27`).
- `bySlug` / `otherProjects` (`projects.ts:540–546`) are used by `apps/[slug].astro:10,17` for the family grid.
- `projects.length` is consumed by `apps/index.astro:14` for the SectionFrame note; FinalCta s "Nine projects" is hard-coded instead (B9).

### 7.2 `src/styles/global.css`

| Concern | Global rule | Consuming component |
|---|---|---|
| Theme tokens | `:45–90` (`--bg, --ink, --muted, --faint, --line, --line-strong, --nav-h:3rem, --page:80rem, --gutter`, light/dark) | all five |
| Type tokens | `:181–241` (`.font-display, .font-serif, .hud-label, .text-muted, .text-faint, .lede`) | all five |
| Buttons | `:244–313` (`.btn, .btn--primary, .btn--secondary`) | FinalCta |
| Layout rails | `:374–389` (`.page, .page-pad, .section, .section-body`), `:401–443` (`.tick*`) | SectionFrame |
| Media frames | `:453–471` (`.media-frame, --portrait, app-card override`) | ShotGrid (and ProjectHero, AppCard, index.astro) |
| Features | `:982–1002` (`.feature-grid, .feature-cell, .feature-cell__top`) | FeatureGrid (+ apps/index.astro) |
| Shots | `:1003–1052` (`.shot-grid, .shot-figure, __head, __frame, __full, __caption, --wide, --full`) | ShotGrid (+ index.astro) |
| Terminal | `:1053–1075` (`.terminal, __bar, pre, img`) | TerminalPanel |
| Final CTA | `:1154–1166` | FinalCta |
| Grid columns | `:1237–1245` (`.feature-grid` 3 cols, `.shot-grid` 2 cols at ≥640px) | FeatureGrid, ShotGrid |
| Reveal | `:1205–1215` (`.js [data-reveal]` hidden/blurred → shown with `'in'`) | FeatureGrid, ShotGrid, TerminalPanel; FinalCta and SectionFrame do not opt in |
| Reduced motion | `:1303–1320` (reveal neutralised, hover transforms disabled) | all reveal-enabled components |

All five components are Astro-scoped-style-free except SectionFrame (which defines its own sticky eyebrow rules in `:28–54`); the rest rely entirely on global classes. This keeps the visual system centralised.

### 7.3 `src/components/ScrollRuler.astro`

- Consumes `data-ruler-label` (SectionFrame `:12`, hero at `index.astro:14`) at `ScrollRuler.astro:281–297` and animates the letter groups at `:299–327`.
- Contract coupling: `NAV_H = 48` (`:243`) ↔ `--nav-h: 3rem` (`global.css:68`); `PAD = 12` (`:244`); rail width 60px (`:59`) and right offset `calc((100vw - var(--page))/2 - var(--ruler-w))` (`:63`) ↔ `--page: 80rem` (`global.css:69`). If `--nav-h` or `--page` changes, the ruler must be updated too.
- `BaseLayout.astro:101` renders `<ScrollRuler />` once, after `<main>`; `:68–70` sets the initial `data-ruler` mode inline to avoid a flash, and `ScrollRuler.astro:252–257` re-evaluates it on media-query changes.
- Letters are `aria-hidden` (`ScrollRuler.astro:54`); the accessible label is SectionFrame s `<h2>`.

### 7.4 `src/layouts/BaseLayout.astro` reveal pipeline

- `:2` imports `global.css` — the sole stylesheet entry point for these components.
- `:64–92` inline head script adds `.js` to `<html>`, sets `data-ruler` and `data-theme`, and installs a **failsafe**: if the reveal module has not set `data-revealReady='1'` within 2500ms, `.js` is removed so `[data-reveal]` content is never left invisible (`:85–90`).
- `:103–124` module script sets `data-revealReady`, selects **only** `[data-reveal]`, and uses an `IntersectionObserver` (`rootMargin: '0px 0px -6% 0px', threshold: 0.04`) to flip each element to `data-reveal='in'`, unobserving afterwards. Stagger is `Math.min(index % 6, 5) * 45ms` (`:118`). Fallback for browsers without IO sets every element to `'in'` (`:121–123`).
- **`data-reveal-group` has no consumer.** `rg` finds it only at `FeatureGrid.astro:7`, `ShotGrid.astro:9`, `index.astro:68`, `apps/index.astro:29`; BaseLayout never queries it and no CSS uses it. It is a semantic marker for a possible future group animation, currently inert (B6).

### 7.5 Other callers and neighbours

- `ProjectHero.astro:4,84` imports/renders TerminalPanel; `:27` links to `#get-it`, which is the SectionFrame with `id="get-it"` at `apps/[slug].astro:46`.
- `index.astro:67–90` hand-builds a `.shot-grid` using the same classes as ShotGrid but different head text (`project.category`) and link target (the project page rather than the image). The two implementations must stay visually in sync via global.css.
- `apps/index.astro:29–33` hand-builds `.feature-grid` cells, sharing FeatureGrid s CSS but not its component.
- `site.ts:8` supplies `site.github` to FinalCta; `site.ts:17–21` supplies nav links (unrelated to these components but part of the same global nav that constrains the sticky eyebrow).

---

## 8. Bugs / defects / risks found (explicit)

Findings are ordered by severity. "No runtime bug" checks with evidence are listed at the end.

### B1 — Medium/Low: trailing full-width logic is gated on `wideFirst`, so odd-count portrait galleries end with a lone half-width figure

- **Location:** `src/components/ShotGrid.astro:14` (the `shot-figure--full` condition), with `:6` (`wideFirst` definition).
- **Evidence:** the trailing-full clause is `index === shots.length - 1 && wideFirst && (shots.length - 1) % 2 === 1`. Since `wideFirst` is false whenever the first shot matches `isPortraitShot`, no portrait gallery ever gets a full-width last figure. IronPulse has **7** portrait shots (`projects.ts:95–103`) and the grid becomes 2 columns at `min-width:640px` (`global.css:1244`): three pairs plus an unpaired 7th figure occupying half a row. The code s own parity correction therefore fails exactly in the case it was meant to help.
- **Impact:** visual asymmetry / ragged last row on the IronPulse detail page (and on any future odd-count portrait set). No data loss or runtime error.
- **Proposed fix:** make the parity check independent of `wideFirst`:
```ts
const remaining = wideFirst ? shots.length - 1 : shots.length;
const trailingFull = index === shots.length - 1 && remaining % 2 === 1;
```
then use `trailingFull ? 'shot-figure--full' : ''` in the class template. This preserves AndroidForge (4 shots, wideFirst → remaining 3, odd → full), leaves CodeScope (3 → remaining 2, even) and PixelForge (7 → remaining 6, even) unchanged, and fixes IronPulse (7 → remaining 7, odd → full). A one-shot figure gets both `--wide` and `--full`, which is harmless because both resolve to `grid-column: 1/-1`.

### B2 — Low (specification mismatch, not a runtime bug): `FinalCta` has no `note` prop

- **Location:** `src/components/FinalCta.astro:1–13` (no frontmatter props at all); call sites `index.astro:117`, `apps/index.astro:37`, `apps/[slug].astro:59` all use `<FinalCta />` with no attributes.
- **Evidence:** the "note" text (`Free to explore`) is passed to the wrapping `SectionFrame` at `index.astro:116`, `apps/index.astro:36`, `apps/[slug].astro:58` and rendered by `SectionFrame.astro:19`. FinalCta s own kicker on `:6` is hard-coded.
- **Impact:** none at runtime; a developer following the brief would try passing a `note` prop and the prop would be silently ignored by Astro.
- **Proposed fix:** either document that `note` belongs to SectionFrame (preferred — the current design has one note per section), or add an optional `note?: string` prop and render it instead of the literal on `:6`.

### B3 — Low: sticky eyebrow lacks the vendor-prefixed backdrop filter used elsewhere

- **Location:** `src/components/SectionFrame.astro:39` (`backdrop-filter: blur(10px)`).
- **Evidence:** `ScrollRuler.astro:90–91` ships both `backdrop-filter` and `-webkit-backdrop-filter`; `SectionFrame.astro` and `SiteNav` (`global.css:482`) ship only the unprefixed form.
- **Impact:** on older WebKit browsers that only support the prefixed property, the sticky bar still has its 90% `color-mix` background, so text remains legible — the frosting effect simply disappears. Cosmetic, not functional.
- **Proposed fix:** add `-webkit-backdrop-filter: blur(10px);` immediately after line 39 for parity with the ruler.

### B4 — Low: TerminalPanel image fallback reserves the wrong aspect ratio

- **Location:** `src/components/TerminalPanel.astro:20–21` (`width="1400" height="800"` → 7:4).
- **Evidence:** real hero assets are 16:10 (e.g. `projects.ts:91` `.webp`), 16:9 vectors (`:388` `.svg`), or square-ish icons (`:493` `icon.png`). The `<img>` is sized by `.terminal img { width:100%; height:auto }` (`global.css:1071–1075`), so the attribute ratio only reserves pre-load space.
- **Impact:** potential cumulative layout shift if the fallback branch becomes active; currently unreachable because the only zero-shot project (Polymath, `projects.ts:497`) has a `terminal` array (`:515–524`), so `useTerminal` is always true.
- **Proposed fix:** derive the hints from the hero source exactly as `ProjectHero.astro:9,66–67` does — compute whether the source ends in `.svg` or `.gif`, then use `720×405` for vectors and `1400×875` otherwise.

### B5 — Low (maintainability): figcaption styling is inline instead of a class

- **Location:** `src/components/TerminalPanel.astro:27` — `style="padding:0.75rem 1rem;border-top:1px solid var(--line)"`.
- **Evidence:** every comparable surface uses global classes (`.terminal__bar` at `global.css:1057–1062`, `.shot-figure__caption` at `:1042–1048`). An inline style has higher specificity and cannot be themed/overridden from `global.css`.
- **Impact:** small inconsistency; no visual defect today.
- **Proposed fix:** add a `.terminal figcaption` rule with that padding and border near `global.css:1053–1075` and drop the inline `style`.

### B6 — Informational: `data-reveal-group` is inert

- **Location:** `src/components/FeatureGrid.astro:7`, `src/components/ShotGrid.astro:9` (plus `index.astro:68`, `apps/index.astro:29`).
- **Evidence:** `BaseLayout.astro:105` queries `[data-reveal]` only; no CSS rule in `global.css` mentions `data-reveal-group`; `rg` shows no other consumer.
- **Impact:** none — animations still work per item via `data-reveal`. The attribute misleads readers into expecting group-coordinated behaviour.
- **Proposed fix:** either implement a group observer in `BaseLayout.astro` (e.g. stagger children of `[data-reveal-group]`) or remove the attribute and document the stagger as index-based (`:118`).

### B7 — Low: dead CSS rule `.shot-figure__frame .tick`

- **Location:** `src/styles/global.css:1021–1023`.
- **Evidence:** neither `ShotGrid.astro:19–33` nor `index.astro:76–81` renders a `.tick` inside `.shot-figure__frame`; the ticks that exist are inside `.project-hero__figure .media-frame` (`ProjectHero.astro:72–75`) and SectionFrame s `.section-shell` (`SectionFrame.astro:14–15`).
- **Impact:** harmless dead code.
- **Proposed fix:** delete the rule, or add registration marks to ShotGrid frames if they were intended.

### B8 — Informational: ShotGrid s vector branch is unreachable with current data

- **Location:** `src/components/ShotGrid.astro:12,25–26`.
- **Evidence:** all `shot.src` values in `projects.ts` are `.webp` (e.g. `:96–103`, `:393`, `:446`); the only `.svg` is Decouple Anything s **hero** (`:388`), handled by `ProjectHero.astro:9,66–67`, not by ShotGrid.
- **Impact:** none; the branch is reasonable defensive coding for future vectors/GIFs.
- **Proposed fix:** no change required; document as future-proofing.

### B9 — Informational: hard-coded project count in FinalCta

- **Location:** `src/components/FinalCta.astro:7` (`"Nine projects. One maintainer."`).
- **Evidence:** `apps/index.astro:14` uses dynamic count in its SectionFrame note; `site.ts:4` also hard-codes "nine".
- **Impact:** adding a tenth project leaves stale copy in FinalCta and site metadata unless edited manually.
- **Proposed fix:** interpolate the project count into the heading, or keep the fixed count but centralise it in `site.ts`.

### B10 — Informational (semantics): sibling and reverse-order headings

- **Location:** `SectionFrame.astro:18` plus slot headings at `index.astro:45,96,102`, `apps/[slug].astro:52`, `apps/index.astro:17`, `FinalCta.astro:7`.
- **Evidence:** `apps/index.astro:14–17` emits an eyebrow `<h2>` before the page s single `<h1>`; `apps/[slug].astro:28–29` does the same before `ProjectHero` s `<h1>`. The "Start exploring" sections contain eyebrow `<h2>` followed immediately by FinalCta s `<h2>` (`index.astro:116–117`, `apps/index.astro:36–37`, `apps/[slug].astro:58–59`).
- **Impact:** no skipped *upward* level (so no axe-core `heading-order` failure) and the h3s remain nested under an h2. Screen-reader outline is merely flatter/more repetitive than ideal.
- **Proposed fix:** if strict nesting is desired, render the eyebrow as a plain label rather than a heading on pages that carry their own `h1`/prose `h2`, or make FinalCta s heading an `<h3>` when it follows an eyebrow. Not recommended without a design decision — the current flat hierarchy is valid.

### B11 — Informational: double hairline at section top

- **Location:** `global.css:382–385` (`.section { border-top }`) + `SectionFrame.astro:37` (`.section-eyebrow { border-block }`).
- **Evidence:** the outer section s top border and the eyebrow s top border are adjacent with no padding between them (`.page` has no top padding), producing what looks like a 2px rule at every section opening.
- **Impact:** purely visual; may be intentional "double rule" instrument styling.
- **Proposed fix:** if a single hairline is wanted, change `border-block` on the eyebrow to `border-bottom` only and keep `.section` s top border.

### Checks with **no bug found** (evidence)

- **Anchor integrity:** the only hash links are `/#about` (`index.astro:37`) and `#get-it` (`ProjectHero.astro:27`); matching `id` values are supplied at `index.astro:42–118` (`about`) and `apps/[slug].astro:46` (`get-it`). Omitted `id` elsewhere is safe because no link targets those sections.
- **XSS:** `<pre>{project.terminal!.join('\n')}</pre>` (`TerminalPanel.astro:15`) and all other interpolations use Astro s default escaping. The literal `<qa-runner>` in `projects.ts:520` is text, not markup; no `set:html` is used by any assigned component.
- **Null guards:** `wideFirst` short-circuits on `shots.length > 2` before touching `shots[0]` (`ShotGrid.astro:6`); `useTerminal` guards the non-null assertion on line 15 (`TerminalPanel.astro:5,15`); `note &&` guards the optional paragraph (`SectionFrame.astro:19`); the caller guards zero-shot projects before rendering ShotGrid (`apps/[slug].astro:38–43`).
- **Z-order:** eyebrow 30 < ruler 40 < nav 50 (`SectionFrame.astro:36`, `ScrollRuler.astro:61`, `global.css:477`) — no overlap regressions.
- **Reduced motion / no-JS:** reveal elements are neutralised at `global.css:1303–1320` and by BaseLayout s 2500ms failsafe (`BaseLayout.astro:85–90`); SectionFrame s sticky bar and all text are CSS-only and remain usable without JS.
- **Theme correctness:** every colour in these components is a `--bg/--ink/--muted/--faint/--line` token or a `text-*` utility, so light/dark themes (`global.css:45–90`) are respected; no hard-coded hex values appear in the five files.
