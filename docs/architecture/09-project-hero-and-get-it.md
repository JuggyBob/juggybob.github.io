# 09 — ProjectHero.astro and GetIt.astro

Scope of this document: the two per-project detail components used by the dynamic project page. Source of truth is the code itself; every claim below cites a file and line. Nothing here is inferred from external project documentation.

Evidence base (all read in full):
- `src/components/ProjectHero.astro` (120 lines)
- `src/components/GetIt.astro` (110 lines)
- `src/pages/apps/[slug].astro` (the only page that mounts them)
- `src/components/SectionFrame.astro`, `TerminalPanel.astro`, `StarCount.astro`
- `src/data/projects.ts` (Project type, the nine records, and helpers)
- `src/styles/global.css` (1320 lines; all rules that affect these components)
- `src/layouts/BaseLayout.astro` (reveal and star-refresh scripts)
- measured pixel dimensions of the hero WebP assets in `public/img/`

---

## 1. Where the two components sit in the page

[slug].astro is the single consumer. It builds one static page per project via `getStaticPaths()` (`src/pages/apps/[slug].astro:12-14`), and mounts `ProjectHero` in the **first** SectionFrame and `GetIt` in the **fourth** SectionFrame:

| Section | index label (source) | note | content |
|---|---|---|---|
| 1 | `project.index` (01…09) | `project.category` | `<ProjectHero project={project} />` (`[slug].astro:28-30`) |
| 2 | index+1, "Highlights" | status | FeatureGrid |
| 3 | index+2, "Screens" | `captures` count or "Command line" | ShotGrid, or a "no graphical interface" note |
| 4 | **index+3, "Get it"** | `project.platforms` | **`<GetIt project={project} />` (`[slug].astro:48-50`)**, section carries `id="get-it"` |
| 5 | index+4, "The others" | "Eight more projects" | FamilyGrid |
| 6 | index+5, "Explore" | "Free to explore" | FinalCta |

The wrapper `<div class={"app-`${project.slug}`"}>` (`[slug].astro:27`) is what supplies the per-project CSS custom properties `--app` and `--app-ink` consumed by both components (see section 7).

Both components are presentational and **stateless**: each takes exactly one prop, `project`, typed as `Project` from `../data/projects`, and neither mutates it. All classification logic is derived at render time from data fields.

---

## 2. ProjectHero.astro — full anatomy

### 2.1 Frontmatter and extraction (`ProjectHero.astro:1-10`)

`ts
import type { Project } from "../data/projects";
import { isPortraitShot } from "../data/projects";
import TerminalPanel from "./TerminalPanel.astro";
import StarCount from "./StarCount.astro";

const { project } = Astro.props as { project: Project };
const hero = project.hero;
const isVector = hero.src.endsWith(".svg")
  || hero.src.endsWith(".gif");
`

- **Props**: a single `project: Project` (`line 7`). No defaults, no destructuring of individual fields. The cast is the component's only type assertion.
- **`hero`** (`line 8`) is `project.hero`, a required `Shot` (`{ src, alt, caption }`, `projects.ts:13-17, 43`). It is present on all nine records, so no null guard is needed. It feeds the figure `src`/`alt`/`caption`, portrait detection, vector detection, and (via BaseLayout) the OG image; it is **not** rendered at all when `shots.length === 0` (Polymath), because the terminal branch wins.
- **`isVector`** (`line 9`) is a pure suffix test on the hero URL: `.svg` or `.gif`. Only Decouple Anything currently hits it (`/img/decouple-anything/demo.svg`, `projects.ts:378-381`); the `.gif` arm is future-proofing, since no GIF exists in `public/img/`. Its sole effect is the `width`/`height` attribute pair at lines 66-67 (see 2.7).

### 2.2 Root and icon (`ProjectHero.astro:12-13`)

- Root: `<header class="project-hero">`. Global CSS `.project-hero` (`global.css:909-912`) gives `padding-block: clamp(3rem, 7vw, 5.5rem)` and `text-align: center` — the whole hero is centre-aligned.
- Icon (`line 13`): an `<img>` with `class="project-hero__icon"`, `src={project.icon}`, `alt=""`, `width="96"`, `height="96"`, `loading="eager"`, `decoding="async"`.
  - The empty `alt` deliberately marks it decorative; the name is already in the `<h1>` and SectionFrame's `<h2>`.
  - CSS (`global.css:913-918`) sizes it `6rem × 6rem` (96 px at the default root size), `margin: 0 auto 1.5rem`, plus a drop shadow. The attributes agree with the CSS box.
  - `loading="eager"` plus `decoding="async"`: the icon is above the fold on every detail page.

### 2.3 Kicker / tab-chip (`ProjectHero.astro:15-18`)

`html
<div class="project-hero__kicker">
  <span class="tab-chip">{project.index}</span>
  <span class="hud-label text-muted">{project.category}</span>
</div>
`

- `.project-hero__kicker` is flex, centred, gap `0.75rem` (`global.css:919-923`).
- `.tab-chip` (`global.css:359-368`) is a hard-edged chip: `min-width:1.7rem`, `height:1.5rem`, background `var(--app, var(--accent))`, **black text** (`color:#000`), mono/700/0.6875rem. All project accents are light saturated colours, so this stays legible; the global reset `border-radius: 0 !important` (`global.css:114-119`) enforces square corners everywhere.
- `.hud-label.text-muted` renders the category (e.g. "Android · Workout logging") in uppercase mono with `letter-spacing:.15em` (`global.css:217-226`).

### 2.4 Headline with accent `<em>` (`ProjectHero.astro:20-22`)

`html
<h1 class="project-hero__title">
  {project.headline.before}<em>{project.headline.accent}</em>{project.headline.after}
</h1>
`

- `headline` is a three-part object (`Headline` at `projects.ts:27-31`, field at line 46): `before`, `accent`, `after`. The three strings are concatenated with **no injected whitespace**, so each record carries its own spaces and punctuation (e.g. IronPulse: "Train with " + "numbers" + " you can trust." gives *Train with numbers you can trust.*, `projects.ts:77-81`).
- CSS (`global.css:925-930`): `margin-top:1.5rem`, `max-width:60rem`, centred, `font-size: clamp(2.25rem, 5.5vw, 4.5rem)`; inherits the `h1` display-face rules (Archivo, weight 620, `letter-spacing:-.035em`, line-height 1.02).
- `<em>` is **de-italicised** and coloured: `.project-hero__title em { font-style: normal; color: var(--app-ink, var(--accent-ink)); }` (`global.css:931-934`). This is the per-project accent word and uses the same `--app-ink` token as the badge and star icon, tying the identity together. In dark mode `--app-ink` is overridden per project (`global.css:104-112`) for contrast.

### 2.5 Lede (`ProjectHero.astro:24`)

`<p class="lede project-hero__lede">{project.summary}</p>` — the long-form description from the data record. It combines two CSS rules:
- `.lede` (`global.css:236-240`): `font-size: clamp(1rem, 1.4vw, 1.125rem)`, `line-height:1.7`, `color: var(--muted)`, `max-width:42rem`.
- `.project-hero__lede` (`global.css:935-938`): `margin: 1.5rem auto 0`, `max-width: 40rem` — the more specific class wins on max-width, so the hero lede is 40 rem rather than 42.
- `p { text-wrap: pretty }` applies globally.

### 2.6 Action buttons (`ProjectHero.astro:26-34`)

Flex row, wrap, centred, `gap:.75rem`, `margin-top:2rem` (`global.css:939-945`). Every button carries `btn` and `hud-label` classes; `.btn` supplies `min-height:3rem`, `padding:.75rem 1.5rem`, mono/700/uppercase, `white-space:nowrap`, plus hover and active transitions (`global.css:244-310`).

| # | Line | Label | Href | Class / target |
|---|---|---|---|---|
| 1 | 27 | `Get {project.name}` | `#get-it` (in-page fragment) | `btn btn--primary hud-label` → inverted fill (`global.css:271-277`) |
| 2 | 28 | `View source` | `project.repo` | `btn btn--secondary`, `target="_blank"`, `rel="noopener noreferrer"` |
| 3 | 29 | `Report an issue` | `project.issues` | secondary, new tab |
| 4 | 30 | `Documentation` | `project.docs` | secondary, new tab |
| 5 (conditional) | 31-33 | `crates.io` | `project.crate` | secondary, new tab; rendered only when `project.crate` is truthy — only Decouple Anything (`projects.ts:410`) and Repro Anything (`projects.ts:465`) define a crate, so only those two pages show five buttons. |

The primary button is the **only in-page link** in the hero; the other four or five are external and consistently use `noopener noreferrer`. The fragment `#get-it` is not defined in this component — see section 5.

### 2.7 Metadata row (`ProjectHero.astro:36-45`)

`html
<div class="project-hero__meta hud-label text-faint">
  <span>{project.platforms}</span><span>·</span>
  <span>{kind ternary}</span><span>·</span>
  <span>{project.status}</span><span>·</span>
  <span class="badge badge--accent" title={project.license}>{project.licenseClass}</span>
  <StarCount project={project} />
</div>
`

The kind ternary at `line 39` is:
`ts
project.kind === "app" ? "Android app"
  : project.kind === "desktop" ? "Desktop app"
  : project.kind === "cli" ? "CLI + MCP"
  : "Evaluation harness"
`

Layout: `.project-hero__meta` is flex-wrap, centred, `gap: .5rem 1.25rem`, `margin-top:1.5rem` (`global.css:946-952`). `.hud-label` makes it mono/uppercase; `.text-faint` gives it `var(--faint)`.

The vertical `·` separators are literal `<span>·</span>` elements between the first four data items; there is deliberately **no** separator before StarCount.

**Kind → label mapping** (final `else` covers `'harness'` and any future kind):

| `project.kind` | Rendered text | Projects |
|---|---|---|
| `app` | `Android app` | IronPulse, Calculator Suite, Discount Hunter |
| `desktop` | `Desktop app` | CodeScope, PixelForge |
| `cli` | `CLI + MCP` | AndroidForge, Decouple Anything, Repro Anything |
| `harness` (else) | `Evaluation harness` | Polymath |

This is a *different* vocabulary from GetIt's `label`/`body` mapping (section 3.1) — both derive from the same `ProjectKind` union (`projects.ts:10`) but phrase things differently.

**Licence badge** (`line 43`): visible text is `project.licenseClass` (one of the three literal strings in `projects.ts:51`); the full `project.license` is exposed via the native `title` tooltip. `.badge` (`global.css:314-328`) gives a 1px hairline border, `--bg-sunken` fill, mono/0.625rem/uppercase; `.badge--accent` (`global.css:329-332`) recolours text to `var(--app-ink, var(--accent-ink))` and tints the border with `color-mix(in srgb, var(--app, var(--accent)) 40%, transparent)`. See section 4 for Decouple.

**StarCount** (`line 44`): a sibling component (`StarCount.astro`) rendering an `<a class="badge stars">` with `href` built as the repo URL plus `/stargazers`, `target="_blank"`, `rel="noopener noreferrer"`, and `data-stars={repo}`, containing an SVG star and a `.stars__value` span. Build-time value comes from `project.stars`, set in the loop at `projects.ts:531-535`; `null` renders `–` with `aria-busy="true"`. BaseLayout's client script then refreshes it via the `data-stars` key (the repo with the GitHub prefix stripped), with a 6-hour TTL and a 15-minute retry cooldown; it never invents a zero. Styling at `global.css:334-357`. It is *not* wrapped in a `<span>`, so mobile separator-hiding (section 6) does not touch it.

### 2.8 Share bar (`ProjectHero.astro:47-53`)

Five fixed cells, no conditionals:

| Child # | Text | Href |
|---|---|---|
| 1 | `Links` (a `<span>`, not a link) | — |
| 2 | `GitHub` | `project.repo` |
| 3 | `Issues` | `project.issues` |
| 4 | `Releases` | `project.releases` |
| 5 | `Docs` | `project.docs` |

CSS (`global.css:953-979`): a 2-column grid with `gap:1px`, `width:fit-content`, `margin:2rem auto 0`, `border:1px solid var(--line)`, `background: var(--line)` — the 1 px gaps reveal the grid background as hairlines. Each cell is `min-height:2.25rem`, `padding:0 .75rem`, `background: var(--bg)`, mono/uppercase/muted; anchors invert to `--invert-bg` and `--invert-fg` on hover and focus (`global.css:976-979, 1290-1297`). At `min-width:640px` it becomes one row via `grid-template-columns: auto repeat(4, minmax(0, auto))` (`global.css:1241`).

### 2.9 Figure branch vs terminal branch (`ProjectHero.astro:55-87`)

The branch condition is **`project.shots.length`** (`line 56`), not the hero media type:

- `shots.length > 0` → screenshot figure (lines 57-81): eight of the nine projects. Even Decouple (`hero: demo.svg`) and Repro (`hero: demo.webp`), whose heroes are terminal captures, take this branch because each has one `shots` entry (`projects.ts:382-385, 424-427`).
- `shots.length === 0` → terminal branch (lines 83-85): only Polymath (`projects.ts:488`). Its hero is the icon PNG (`projects.ts:481-484`) but is never displayed here; instead `<TerminalPanel project={project} />` renders. TerminalPanel (`TerminalPanel.astro:5-25`) itself chooses a pre-rendered command block when `project.terminal?.length` is truthy — Polymath is the only record with a `terminal` array (`projects.ts:515-522`) — and otherwise falls back to an `<img src={project.hero.src}>` of the captured output. The caption differs accordingly: "A representative local command sequence. No graphical interface." vs "Genuine captured output from the project.". The outer wrapper carries `data-reveal`.

#### Screenshot figure detail

- `<figure class="project-hero__figure" data-reveal>` (`line 57`).
- **Figure head** (lines 58-61): `<p class="hud-label text-muted">{project.name} · overview</p>` on the left and `<p class="hud-label text-accent">Screenshot</p>` on the right. The accent word uses `--accent-ink` (note: **not** `--app-ink` here), giving a default blue tone.
- **Media frame** (`line 62`): the class is `media-frame` plus either `media-frame--portrait` or `media-frame--video` according to `isPortraitShot(hero.src)`. That helper (`projects.ts:537-538`) is a regex `\/img\/(ironpulse|calcsuite|discounthunter)\/` — only the three Android apps get the portrait frame. Measured assets confirm the intent: IronPulse `720×1600`, Calculator Suite `720×1600`, Discount Hunter `900×2000` — all exactly 9:20 (0.45), matching `.media-frame--portrait { aspect-ratio: 9/20 }` (`global.css:468-470`). Everything else gets `.media-frame--video { aspect-ratio: 16/9 }` (`global.css:465-467`).
- **Image attributes** (lines 63-71): `src={hero.src}`, `alt={hero.alt}`, `width={isVector ? 720 : 1400}`, `height={isVector ? 405 : 875}`, `loading="eager"`, `decoding="async"`, `fetchpriority="high"`. It is the LCP candidate of the detail page. CSS `.media-frame img { width:100%; height:100%; object-fit:cover; transition: transform 500ms var(--ease) }` (`global.css:459-464`) overrides the attribute-derived box. The hover scale used for ShotGrid (`global.css:1288-1289`) is scoped to `.shot-figure a`, so the hero image does **not** zoom on hover.
- **Ticks** (lines 72-75): four empty `<span>` elements with classes `tick tick--tl`, `tick--tr`, `tick--bl`, `tick--br` and `aria-hidden="true"`, inside the relatively-positioned media frame. Base `.tick` is an 11×11 crosshair drawn with `::before` (1 px vertical line) and `::after` (1 px horizontal line) in `--line-strong` (`global.css:401-427`); corner offsets are at `global.css:428-443`, pulled flush to the frame edge at `max-width:1023px` (`global.css:1220-1221`) and inset 6 px at `min-width:1024px` (`global.css:1264-1265`).
- **Caption** (lines 77-80): `<figcaption class="project-hero__figure-caption">` with `<span class="hud-label text-muted">{hero.caption}</span>` and a static counter `<span class="hud-label text-faint">01</span>`. The "01" is a decorative index for the first capture (ShotGrid captions below supply the rest).

#### Scoped styles (`ProjectHero.astro:90-120`)

| Selector | Rules | Lines |
|---|---|---|
| `.project-hero__terminal` | `margin-top:3.5rem; max-width:32rem; margin-inline:auto` | 91-95 |
| `.project-hero__figure` | `margin-top:3.5rem; max-width:22rem; margin-inline:auto; border:1px solid var(--line); background:var(--bg)` | 96-102 |
| `.project-hero__figure-head, .project-hero__figure-caption` | flex, `align-items:center`, `justify-content:space-between`, `gap:1rem`, `padding:.7rem 1.25rem` | 103-110 |
| `.project-hero__figure-head` | `border-bottom:1px solid var(--line)` | 111-113 |
| `.project-hero__figure-caption` | `border-top:1px solid var(--line)` | 114-116 |
| `.project-hero__figure .media-frame` | `border:0` — the outer figure owns the hairline border, so the inner frame drops its own | 117-119 |

Why the two max-widths differ: the **figure is intentionally phone-sized** (`22rem` ≈ 352 px) so a portrait screenshot reads like a device preview inside a bordered catalogue plate; the **terminal block is wider** (`32rem` ≈ 512 px) so command lines and captured terminal output have room. Both are centred with `margin-inline:auto`. Note that `22rem`, not 9/20 of a larger width, is what actually constrains the hero figure — the aspect-ratio only shapes the media inside that column.

---

## 3. GetIt.astro — full anatomy

### 3.1 Derived copy from `project.kind` (`GetIt.astro:6-31`)

Three `const`s are computed at render time with nested ternaries over the `ProjectKind` union; none of these strings live in `projects.ts` — this component is the sole owner of the "how to get it" prose.

**`label` → `<h3>` (`GetIt.astro:6-13`, rendered at line 47):**

| `kind` | `label` |
|---|---|
| `app` | `Install the Android app` |
| `desktop` | `Download for Windows` |
| `cli` | `Install or build from source` |
| `harness` (else) | `Run the harness locally` |

**`body` → first `<p>` (`GetIt.astro:15-24`, rendered at line 48):**

| `kind` | `body` |
|---|---|
| `app` | Published APK and checksum attached to the GitHub release; repo has full source, documentation and issue tracker. |
| `desktop` | Windows builds on GitHub with checksums; repo holds source, architecture notes and supported-format documentation. |
| `cli` **with** `downloads` | "Prebuilt binaries for the supported platforms are attached to the GitHub release, alongside checksums. The crate and source installation are also available, with contracts and MCP documentation in the repository." → Decouple Anything and Repro Anything. |
| `cli` **without** `downloads` | "The source, contracts and MCP documentation live in the repository. Where a crate is published, it is linked below; otherwise build from the checked-out source." → AndroidForge. |
| `harness` (else) | No installer and no graphical interface: clone the repository, start an OpenAI-compatible local model server, run one of the Python suites. → Polymath. |

Only `body` branches on `downloads`; `label` and `checks` do not.

**`checks` → `<ul class="getit__checks">` (`GetIt.astro:26-31`, rendered at lines 49-57):**

| `kind` | Three bullet strings |
|---|---|
| `app` | `No account`, `No tracking`, `Checksums published` |
| `desktop` | `Runs locally`, `No account`, `Checksums published` |
| `cli` / `harness` (falls through to the final `else`) | `Local-first`, `No hosted service`, `Public repository` |

Each `<li>` (lines 49-56) contains an inline 14×14 SVG checkmark: `viewBox="0 0 16 16"`, `fill="none"`, `stroke="var(--app-ink, var(--accent-ink))"`, `stroke-width="2"`, `aria-hidden="true"`, with `<path d="m3 8 3 3 7-7" />` — so it inherits the project accent. The component-scoped rule `.getit__checks li { display:inline-flex; align-items:center; gap:.4rem }` (`GetIt.astro:107-109`) aligns each tick with its text; the global `.getit__checks` (`global.css:1097-1104`) is a wrapping flex with `gap:.5rem 1.5rem`, `margin-top:1.5rem`, muted `0.875rem` text.

### 3.2 Primary target and label special case (`GetIt.astro:33-39`)

`ts
const primaryTarget = project.slug === "polymath" ? project.docs : project.releases;
const primaryLabel =
  project.slug === "polymath"
    ? "Read the documentation"
    : project.kind === "cli" || project.kind === "harness"
      ? "View repository releases"
      : "Latest release";
`

- This is the only place in the codebase keyed on `project.slug` (not `kind`) for behaviour. Polymath is special because it is **unversioned and has no actual releases** (`version: "unversioned"`, `projects.ts:510`; note at line 512: "No releases, no graphical UI and no crates.io package"), so routing its primary CTA to `/releases` would be a dead end. Its `docs` is the README (`projects.ts:514`), which contains the run instructions — hence "Read the documentation".
- Every other project points to `project.releases`. Label wording splits by kind: `cli` and `harness` say "View repository releases" (their release pages are asset lists), while `app` and `desktop` say "Latest release" (their `releases` URLs already end in `/releases/latest`, `projects.ts:117, 207, 220, 266, 316, 364, 411, 466`).
- Cross-reference: the hero's `Get {name}` button and the share-bar `Releases` link always use `project.releases` regardless of this special case (sections 2.6 and 2.8) — so on Polymath the hero still offers a Releases link; only the GetIt primary CTA diverges to docs.

### 3.3 Two-column layout and the wide buttons (`GetIt.astro:42-67`)

- Root `<div class="getit">` (`line 42`). Global CSS `.getit` (`global.css:1078-1082`) is a **single-column grid with 1 px gaps** by default; both cells have a background so the gap reads as a hairline. At `min-width:1024px` it becomes `grid-template-columns: minmax(0,7fr) minmax(0,4fr)` (`global.css:1267`) — a 7:4 copy/sidebar split.
- `.getit__main` (`line 43`, `data-reveal`): eyebrow `<p class="hud-label text-accent">Get it</p>` (line 44), `<h3>{label}</h3>` (line 47), `<p>{body}</p>` (line 48), the checks list (lines 49-57), then the optional note (line 59).
  - `.getit__main p { margin-top:1rem; color:var(--muted); max-width:40rem }` (`global.css:1092-1096`); `.getit__main h3` is `clamp(1.5rem,2.5vw,2.25rem)` (`global.css:1088-1091`). `global.css:235` additionally pins `.getit__main p.text-accent { color: var(--accent-ink) }` for the eyebrow.
- `.getit__side` (`line 62`, `data-reveal`): a flex column, `justify-content:center`, `gap:.75rem` (`global.css:1105-1110`).
  - Version line (`line 63`): a `.hud-label.text-faint` paragraph reading `No semantic version` when `project.version === "unversioned"`, otherwise `Version ${project.version}`. The value can have been replaced at build time by the latest GitHub release in `projects.ts:531-533`.
  - **Primary button** (lines 64-66): classes `btn btn--primary btn--wide hud-label`, `href={primaryTarget}`, new tab with `noopener noreferrer`, text `{primaryLabel}`.
  - **Secondary button** (`line 67`): `btn btn--secondary btn--wide hud-label`, `href={project.repo}`, label `Source code`, new tab.
  - `.btn--wide { width:100% }` (`global.css:311-313`) overrides `.btn { width:fit-content; flex:none }` (`global.css:244-253`), so each button fills the sidebar column; the flex column gap handles vertical spacing.

### 3.4 Link list (`GetIt.astro:68-88`)

A `.link-list` (`global.css:1111-1128`) with a top hairline and one row per anchor (`display:flex; justify-content:space-between; padding:.85rem 0; border-bottom:1px solid var(--line)`): label on the left, `<small>` mono/faint tag on the right. Hover colours to `--accent-ink` and nudges `translateX(.35rem)` (`global.css:1290-1295`, disabled under reduced motion at line 1319).

| Line | Label (left) | `small` (right) | Href | Condition |
|---|---|---|---|---|
| 69-72 | `GitHub repository` | `github.com` | `project.repo` | always |
| 73-76 | `Issue tracker` | `github.com` | `project.issues` | always |
| 77-80 | `Documentation` | `docs` | `project.docs` | always |
| 81-84 | `Licence · {project.licenseClass}` | `{project.license}` | `project.licenseUrl` | always; `title={project.license}` too |
| 85-88 | `crates.io package` | `rust` | `project.crate` | only when `project.crate` is set (Decouple, Repro) |

Every row uses `target="_blank"` and `rel="noopener noreferrer"`. The licence row is notable: it prints the **short class** in the visible label and the **full licence sentence** in `<small>` plus the tooltip, and its destination is the *licence evidence file* rather than a generic licence page (see section 4).

### 3.5 Prebuilt binaries (`GetIt.astro:90-102`)

Only fires when `project.downloads` is defined — exactly two records:
- **Decouple Anything** (`projects.ts:414-421`): 5 rows — macOS Apple Silicon, macOS Intel, Windows x64, Linux x64, SHA-256 checksums.
- **Repro Anything** (`projects.ts:467-473`): 4 rows — macOS Apple Silicon, Windows x64, Linux x64, SHA-256 checksums.

Markup: a wrapper `<div style="margin-top:1.5rem">`, `<p class="hud-label text-accent">Prebuilt binaries</p>`, then a second `.link-list` whose anchors use `href={download.url}`, label `{download.label}`, and a uniform `<small>release asset</small>` tag. All are direct `github.com/.../releases/download/v0.1.1/...` asset URLs, new tab with `noopener noreferrer`. This block also makes the `cli`-with-downloads branch of `body` (section 3.1) truthful.

### 3.6 Note rendering (`GetIt.astro:59`)

`{project.note && <p class="hud-label text-faint" style="margin-top:1.5rem">{project.note}</p>}` — an optional small-print caveat displayed at the **end of `.getit__main`** (not the sidebar). Seven of the nine projects have a `note` in data (Calculator Suite, CodeScope, PixelForge, AndroidForge, Decouple, Repro, Polymath). Because it uses `.hud-label`, the long sentence is rendered uppercase mono at 0.6875rem with 0.15em letter-spacing — deliberately a "footnote" register. The inline `margin-top:1.5rem` overrides the global `.getit__main p { margin-top:1rem }` (`global.css:1092-1096`).

### 3.7 Scoped style (`GetIt.astro:106-110`)

Only one component-scoped rule: `.getit__checks li { display:inline-flex; align-items:center; gap:.4rem }`. Everything else comes from `global.css`.

---

## 4. Licence display, and why Decouple says "No license specified"

The three licence fields are typed side by side in `projects.ts:50-52`:

| Field | Type | Role |
|---|---|---|
| `license` | `string` | Verified human-readable fact (full name or nuance) |
| `licenseClass` | `"Open source" \ "Source available" \ "No license specified"` | Short, controlled vocabulary shown in the UI |
| `licenseUrl` | `string` | The evidence the class is based on |

**ProjectHero** (`line 43`) shows `licenseClass` as the badge text and `license` only as the `title` tooltip. **GetIt** (`lines 81-84`) shows `Licence · {licenseClass}` as the row label, `{license}` as the `<small>` right-hand text **and** as `title`, and links the whole row to `licenseUrl`. The short class is the scannable summary; the long string and URL carry the nuance.

**Decouple Anything specifically** (`projects.ts:404-406`):
- `license: "MIT declared in package metadata; no LICENSE file in the repository"`
- `licenseClass: "No license specified"`
- `licenseUrl: "https://github.com/JuggyBob/decouple-anything/blob/main/Cargo.toml"`

That is a deliberate data decision, not a component fallback or a bug: the repository publishes MIT in `Cargo.toml` but has **no LICENSE file**, so the author chose the conservative class `No license specified` rather than claiming `Open source`. The components faithfully print whatever `licenseClass` says; there is no logic in either file that special-cases Decouple. The UI therefore reads:
- Hero badge: **No license specified**, with a tooltip explaining the MIT-in-metadata nuance.
- GetIt row: **Licence · No license specified** / small text *MIT declared in package metadata; no LICENSE file in the repository*, linking to `Cargo.toml` as the evidence.

The other two classes behave the same way: `Source available` for IronPulse and Calculator Suite (PolyForm Noncommercial, `projects.ts:113-115, 164-166`), `Open source` for the remaining six. All three badges receive the identical `.badge--accent` treatment — see finding R5.

---

## 5. Why `#get-it` lives on the SectionFrame, and how the scroll works

- The hero button (`ProjectHero.astro:27`) is a plain fragment link `href="#get-it"`. There is no `id="get-it"` anywhere in ProjectHero or GetIt — grepping `src/` finds the literal only in that button and in the SectionFrame call.
- The id is supplied by the page, on the enclosing section: `<SectionFrame id="get-it" index={String(Number(project.index) + 3).padStart(2,"0")} label="Get it" note={project.platforms}>` (`src/pages/apps/[slug].astro:48`).
- `SectionFrame.astro:10` applies it verbatim: `<section class="section" id={id} data-ruler-label={label}>`. So the anchor target is the **whole section**, including its sticky eyebrow (e.g. "04 / Get it") and the GetIt grid beneath it — clicking "Get {name}" lands on a labelled section rather than an invisible point inside the markup. Putting the id on the SectionFrame also keeps the component reusable and unaware of page placement; moving GetIt to another section would not require editing it.
- Scrolling behaviour:
  - `html { scroll-behavior: smooth; scroll-padding-top: calc(var(--nav-h) + 1rem) }` (`global.css:124-125`), with `--nav-h: 3rem` (`global.css:68`), gives a smooth animated jump and reserves 4 rem at the top so the sticky site nav (`position:sticky; top:0`) does not cover the section eyebrow.
  - `prefers-reduced-motion: reduce` sets `html { scroll-behavior:auto }` (`global.css:1304`), so the jump is instantaneous for users who opt out.
  - SectionFrame's own eyebrow is `position:sticky; top:var(--nav-h)` with a blurred background (`SectionFrame.astro:22-28`), keeping the "Get it" label visible while the GetIt content scrolls.

---

## 6. Responsive behaviour (global.css, exact rules)

| Breakpoint | Rule | Lines | Effect on these components |
|---|---|---|---|
| base | `.project-hero__actions` flex-wrap, centre | 939-945 | Buttons flow onto multiple rows as needed on desktop |
| base | `.share-bar` = 2-column grid, hairline gaps, `width:fit-content` | 953-979 | "Links / GitHub / Issues / Releases / Docs" starts as a 2×3 block |
| base | `.getit` = single column | 1078-1082 | Copy above sidebar on phones and tablets |
| `max-width:1023px` | tick corners flush to frame edges | 1220-1221 | Crosshair ticks hug the hero figure media |
| `max-width:639px` | `.share-bar > :last-child:nth-child(odd) { grid-column:1/-1 }` | 1225 | The bar always has 5 children, so `Docs` (child 5, odd) spans both columns — no orphan half-cell |
| `max-width:639px` | `.project-hero__actions { display:grid; grid-template-columns: repeat(2, minmax(0,1fr)) }` plus `.btn { width:100% }` | 1230-1231 | Hero actions become a strict 2-column button grid with equal-width cells |
| `max-width:639px` | `.project-hero__actions .btn--primary { grid-column:1/-1 }` | 1232 | `Get {name}` always occupies its own full-width row first |
| `max-width:639px` | `.project-hero__actions > :last-child:nth-child(even) { grid-column:1/-1 }` | 1233 | For 4-button projects the final button (`Documentation`) is full width — see R4 for the 5-button case |
| `max-width:639px` | `.project-hero__meta > span:nth-child(even) { display:none }` | 1234 | Hides the three literal `·` separators (children 2, 4, 6), leaving platforms / kind / status / badge / stars as wrapped chips; StarCount is an `<a>`, so it is unaffected |
| `max-width:639px` | `.badge { font-size:.59375rem }` | 1235 | Slightly smaller licence badge and stars |
| `min-width:640px` | `.share-bar { grid-template-columns: auto repeat(4, minmax(0,auto)) }` | 1241 | Five cells in one row |
| `min-width:1024px` | `.getit { grid-template-columns: minmax(0,7fr) minmax(0,4fr) }` | 1267 | Copy and sidebar side-by-side; wide buttons fill the 4fr column |
| `min-width:1024px` | tick corners inset 6 px | 1264-1265 | Crosshair ticks sit just inside the figure media |
| reveal system | `.js [data-reveal]` hidden with opacity 0 / translateY(22px) / blur(6px); `.js [data-reveal="in"]` revealed | 1205-1214 | Hero figure and terminal wrapper plus both GetIt cells start hidden and fade in via BaseLayout's IntersectionObserver; a 2500 ms failsafe in BaseLayout removes `.js` if the module never runs |
| reduced motion | reveals forced visible, transitions off | 1304-1319 | All content shows immediately |

Beyond these, the hero figure's **22rem** and terminal's **32rem** max-widths are component-scoped and *not* overridden by media queries, so they stay bounded at every width.

---

## 7. Cross-file dependency map

| Dependency | Source | Consumed by | Purpose |
|---|---|---|---|
| `Project`, `Shot`, `Headline` types; `ProjectKind` | `data/projects.ts:10-63` | both components" frontmatter | Type-only imports; compile-time contract |
| `projects[]` nine records, build-time `version` and `stars` mutation | `data/projects.ts:66-528, 531-535` | `[slug].astro:12-14, 17` | Supplies every string and URL the components render |
| `isPortraitShot()` | `data/projects.ts:537-538` | `ProjectHero.astro:3, 62` | Chooses `media-frame--portrait` vs `--video` |
| `latestReleases`, `latestStars` | `data/latest-releases.ts`, `data/latest-stars.ts` (imported at `projects.ts:8-9`) | indirectly via `project.version` and `project.stars` | GetIt version line and StarCount value |
| `TerminalPanel` | `components/TerminalPanel.astro` | `ProjectHero.astro:4, 84` | Renders the no-screenshots branch (Polymath) |
| `StarCount` | `components/StarCount.astro` | `ProjectHero.astro:5, 44` | Star badge inside the metadata row; pairs with BaseLayout's live-refresh script keyed on `data-stars` |
| `SectionFrame` | `components/SectionFrame.astro` | `[slug].astro:2, 28, 34, 40, 48, 55, 61` | Provides the `#get-it` anchor and the section shell/eyebrow |
| `global.css` | imported by `BaseLayout.astro:1` | all classes in both components | Utilities (`.hud-label`, `.text-*`, `.btn*`, `.badge*`, `.tab-chip`, `.media-frame*`, `.tick*`, `.share-bar`, `.getit*`, `.link-list`, `.lede`), responsive grid, reveal states |
| Per-project identity class `app-${slug}` | wrapper in `[slug].astro:27`; definitions at `global.css:93-112` | `--app` and `--app-ink` used by tab-chip, hero `<em>`, badge, stars, check SVG | Colour identity, with dark-theme overrides at `global.css:104-112` |
| `BaseLayout` reveal script | `BaseLayout.astro:~95-112` | every `data-reveal` in ProjectHero (`57`, `83`) and GetIt (`43`, `62`) | Staggered entrance animation; failsafe |
| `BaseLayout` head and OG tags | `BaseLayout.astro:20-32` | `image={project.hero.src}` from `[slug].astro:22` | The same `hero` object feeds the social preview |
| Astro static build | `astro.config.mjs`, `package.json` (`astro ^5.6.1`, build = `astro check && astro build`) | `[slug].astro:12-14` | All nine pages are pre-rendered; no client framework involved |

---

## 8. Bugs / defects / risks found (explicit)

No crash-level or broken-link bug was found: all href fields are populated on all nine records, the `#get-it` anchor exists exactly once per page, and the portrait/video aspect ratios match the measured assets for the three portrait projects. The following are concrete, evidenced findings, ordered by severity.

### R1 — MEDIUM: portrait detection is a path regex coupled to an inconsistent asset folder name

- **Evidence**: `projects.ts:537-538` matches only `/img/(ironpulse|calcsuite|discounthunter)/`. The Discount Hunter records use `/img/discounthunter/...` (`projects.ts:191, 193-203`) while its slug is `discount-hunter` (`projects.ts:175`) and its identity class is `.app-discount-hunter` (`global.css:95`). `public/img/` contains **both** `discounthunter/` and `discount-hunter/` folders with different file sizes (e.g. `feed.webp` is 68,004 B in one and 81,258 B in the other), i.e. a duplicated or orphaned asset set.
- **Impact**: if the data paths are ever normalised to the slug spelling (`/img/discount-hunter/`), `isPortraitShot` silently returns false and the 900×2000 phone captures get squeezed into the 16:9 `.media-frame--video`, cropping most of the screenshot. Nothing in the type system or build catches this.
- **Proposed fix**: make orientation an explicit field on `Shot` (e.g. `orientation?: "portrait"`) set in the data, and have `ProjectHero.astro:62` read `hero.orientation`; alternatively normalise the asset directory to one spelling and include both spellings in the regex as an interim guard. Also consolidate the duplicate folder.

### R2 — LOW: hardcoded intrinsic `width`/`height` disagree with the real assets and with the frame aspect ratio

- **Evidence**: `ProjectHero.astro:66-67` emits `1400×875` (1.6) for every non-vector hero and `720×405` (1.778) for vectors. Measured assets: portrait heroes 720×1600 and 900×2000 (0.45), CodeScope 1800×976 (1.844), PixelForge 1400×875 (1.6), AndroidForge 1400×761 (1.840), Repro `demo.webp` 1280×720 (1.778), Decouple `demo.svg` declared 720×405. The frame is 9/20 for portrait (an exact match) but 16/9 for every other hero (`global.css:465-470`), so objects with 1.6 or 1.844 ratios are cropped by `object-fit: cover` (`global.css:459-464`).
- **Impact**: no visible CLS in normal operation because CSS overrides the attributes and CSS is render-blocking, but the attributes are wrong for nearly every hero and can produce a wrong aspect box if styles fail to load; the 16/9 frame also crops a few pixels off non-16:9 screenshots.
- **Proposed fix**: add `width` and `height` to `Shot` in `projects.ts:13-17` with the true per-asset values and render them at `ProjectHero.astro:66-67`; consider `object-fit: contain` (or a per-shot aspect ratio) if cropping screenshots is undesirable.

### R3 — LOW: nested `data-reveal` on the terminal branch double-animates

- **Evidence**: `ProjectHero.astro:83` wraps `<TerminalPanel>` in `<div class="project-hero__terminal" data-reveal>`; `TerminalPanel.astro:5` independently renders `<figure class="terminal" data-reveal>`. `BaseLayout.astro:~97-110` iterates every `[data-reveal]` and assigns a staggered `transitionDelay` by DOM index, so two nested elements reveal with different delays.
- **Impact**: on Polymath the terminal can appear to fade in twice or arrive noticeably later than the rest of the hero. No functional breakage.
- **Proposed fix**: remove `data-reveal` from either the wrapper (`ProjectHero.astro:83`) or the inner figure (`TerminalPanel.astro:5`), or add an opt-out prop to TerminalPanel so the inner reveal is skipped when embedded.

### R4 — LOW: mobile "last child full width" rule only covers even button counts

- **Evidence**: `global.css:1233` is `.project-hero__actions > :last-child:nth-child(even) { grid-column:1/-1 }`. Projects without a crate have 4 action buttons (`ProjectHero.astro:27-30`), so child 4 is even and spans the row. Decouple and Repro render a 5th `crates.io` button (`ProjectHero.astro:31-33`), making the last child odd; it stays half-width with an empty second cell.
- **Impact**: inconsistent mobile layout across the catalogue — two pages show a lonely half-width final button.
- **Proposed fix**: replace the selector with `.project-hero__actions > :last-child { grid-column:1/-1 }` (the primary button is always the *first* child, so it is unaffected), or add a matching `:nth-child(odd)` variant.

### R5 — LOW / design risk: licence severity is not visually encoded

- **Evidence**: the data defines three distinct classes (`projects.ts:51`), but `ProjectHero.astro:43` always applies `badge badge--accent` and `GetIt.astro:85` uses the plain link style; `global.css:329-332` colours all three identically with the project accent.
- **Impact**: Decouple's "No license specified" reads with the same visual confidence as an MIT/Apache "Open source" badge. Users scanning the hero cannot tell restrictive or unspecified licences apart without hovering for the `title` or reaching GetIt's small text. The nuance is present, just not scannable.
- **Proposed fix**: add a modifier (e.g. `badge--caution` for `No license specified` and `badge--muted` for `Source available`) keyed off `licenseClass`, with matching contrast-safe colours in light and dark themes.

### R6 — INFO: brittle slug-based special case

- **Evidence**: `GetIt.astro:33-39` hard-codes `project.slug === "polymath"` to route the primary CTA to docs. Nothing else in either component keys on slug.
- **Impact**: a future unversioned or no-release project would need another literal added here; forgetting it produces a primary button pointing at an empty releases page — exactly the case the special case avoids today.
- **Proposed fix**: drive it from data, e.g. an optional `primaryCta?: { label: string; url: string }` on `Project`, defaulting to the current releases behaviour, and remove the slug literal.

### Explicitly checked and *not* bugs

- `#get-it` resolves exactly once per page (`[slug].astro:48` `SectionFrame id` → `SectionFrame.astro:10`), and every other anchor field (`repo`, `issues`, `releases`, `docs`, `crate`, `licenseUrl`, `downloads[].url`) is populated on all nine records; no empty `href` is generated.
- `isPortraitShot` currently matches the exact directory names used in data, and measured hero dimensions are exactly 9:20 for all three portrait cases — the frame choice is correct today (the risk is future fragility only, R1).
- Decouple's "No license specified" is **intentional data**, not a missing-value fallback: `licenseClass` is explicitly assigned at `projects.ts:405`, with an explanatory `license` and evidence `licenseUrl` at lines 404 and 406.
- External links consistently use `target="_blank"` rel=`noopener noreferrer`; decorative icons and ticks use `aria-hidden`; and the hero `<em>` uses `font-style:normal` so the accent word stays plain, screen-readable text rather than italics.
