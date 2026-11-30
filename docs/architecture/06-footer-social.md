# 06 — Footer and social links

**Scope of this document:** `src/components/SiteFooter.astro`, `src/components/SocialLinks.astro`, and the CSS/ARIA contracts they depend on in `src/styles/global.css`, `src/data/site.ts`, `src/data/projects.ts`, `src/layouts/BaseLayout.astro`, `README.md` and `src/pages/index.astro`. Source was read as truth; git history (`f732953`, `30a5c1d`, `2e283bb`) and the built `dist/index.html` were used only to explain *why* the current copy/ARIA looks the way it does. No source file was modified.

---

## 1. File inventory and dependency graph

| File | Role in this area |
| --- | --- |
| `src/components/SiteFooter.astro` (61 lines) | The site-wide footer: five-cell hairline grid, four navigation landmarks, bottom bar, one default-variant `SocialLinks`. |
| `src/components/SocialLinks.astro` (112 lines) | Reusable four-link social list with `compact` prop, per-link `aria-label`, inline SVG icons, scoped CSS for column/row variants and reduced motion. |
| `src/data/site.ts` (21 lines) | Single source of truth for name, GitHub, `youtubeMain`, `youtubeCoding`, `discord`, `email`, canonical URL. |
| `src/data/projects.ts` | Single source of truth for the nine project slugs/names/docs links used by the footer's Projects and Resources cells. |
| `src/styles/global.css` | Theme tokens (`--muted`, `--faint`, `--ink-strong`, `--line`, `--font-mono`, `--ease`, `--gutter`, `--page`), `.page`, `.hud-label`, `.text-faint`, `.nav-logo`, all `.site-footer`/`.footer-*` rules, focus ring, and the global reduced-motion block. |
| `src/layouts/BaseLayout.astro` | Imports global CSS (line 1) and renders `<SiteFooter />` on **every** route (line 100), after `<main id="main">` (line 99). |
| `src/pages/index.astro` | Renders the only second instance, `<SocialLinks compact />`, inside the About Ivan section (line 111). |
| `README.md` | Documents the accuracy policy (line 69–71), including the Discord-profile-not-server decision. |
| `astro.config.mjs` | Static `directory` output, `compressHTML: true`, `inlineStylesheets: 'auto'` — explains the scoped `data-astro-cid-*` attributes and inlined `<style>` seen in `dist/index.html`. |

Import chain: `BaseLayout.astro → SiteFooter.astro → SocialLinks.astro → site.ts`, plus `SiteFooter.astro → projects.ts → latest-releases.ts / latest-stars.ts`. `index.astro → SocialLinks.astro` independently. The component has **no** client-side script; everything is static HTML + scoped CSS.

---

## 2. `SiteFooter.astro` — grid architecture

### 2.1 Frontmatter (lines 1–5)

```
1  ---
2  import { site } from '../data/site';
3  import { projects } from '../data/projects';
4  import SocialLinks from './SocialLinks.astro';
5  ---
```

Three imports only: site metadata, the nine-project catalogue, and the social component. There are no props, no `Astro.props`, no conditional rendering; the footer is deterministic at build time. Everything rendered from `projects` is derived from the mutable `projects` array in `projects.ts` (whose `version`/`stars` are patched in-place at module load from `latest-releases.ts`/`latest-stars.ts`), but the footer only reads `slug`, `name` and `docs`.

### 2.2 DOM skeleton and landmarks (lines 7–61)

```
footer.site-footer
└── div.page                                  (80rem rail, side hairlines)
    ├── div.footer-grid                       (5 cells)
    │   ├── div.footer-cell.footer-brand      (brand cell — NOT a landmark)
    │   ├── nav.footer-cell[aria-label="Footer projects"]
    │   ├── nav.footer-cell[aria-label="Explore"]
    │   ├── nav.footer-cell[aria-label="Resources"]
    │   └── nav.footer-cell[aria-label="Connect"]
    └── div.footer-bottom.hud-label.text-faint
```

The outer `<footer>` (line 7) is a contentinfo landmark implicitly. Inside, four of the five cells are explicit `<nav>` landmarks with **unique accessible names**; the brand cell is a plain `<div>` because it contains a single logo link and giving it a landmark would add noise.

### 2.3 Cell-by-cell copy and links

**Brand cell (lines 10–19).**
- `<a class="nav-logo" href="/" style="padding-inline:0;border:0">` (line 11) reuses the global `.nav-logo` typography from `global.css` (display font, weight 750, `letter-spacing:-0.04em`, `color: var(--ink-strong)`) while the inline style removes the header-specific side padding and right border so the cell hugs the hairline grid.
- Inline SVG (lines 12–15): 32×32 diamond-of-four-arrows mark, `fill="none"`, `stroke="currentColor"`, `stroke-width="2.2"`, `aria-hidden="true"`. `currentColor` makes it follow `--ink-strong` in both themes.
- `span` with `{site.name}` → literal `JuggyBob` (line 16).
- Tagline `<p class="hud-label text-faint" style="margin-top:1rem">Independent software, built and maintained by Ivan.</p>` (line 18). `hud-label` gives mono/uppercase/0.6875rem/0.15em tracking; `text-faint` gives `color: var(--faint)`.

**Projects cell (lines 21–26).** `nav[aria-label="Footer projects"]`, visible label `<p class="hud-label text-faint">Projects</p>`, then `<ul>` generated by `projects.map(...)`: nine `<li><a href={`/apps/${project.slug}/`}>{project.name}</a></li>`. Source expression: `${`/apps/${project.slug}/`}`. In order: IronPulse, Calculator Suite, Discount Hunter, CodeScope, PixelForge, AndroidForge, Decouple Anything, Repro Anything, Polymath. All are internal links — no `target`/`rel`. Verified in `dist/index.html`.

**Explore cell (lines 28–35).** `nav[aria-label="Explore"]`, three static links: `Home → /`, `All projects → /apps/`, `About Ivan → /#about`. The `/#about` target is `SectionFrame id="about"` in `index.astro:92`; `html { scroll-padding-top: calc(var(--nav-h) + 1rem) }` in `global.css` keeps it clear of the sticky header.

**Resources cell (lines 37–44).** `nav[aria-label="Resources"]`, `projects.slice(0, 4).map(...)` emits four external links, each with `target="_blank" rel="noopener noreferrer"`. Concrete resolved URLs (from `projects.ts` and confirmed in `dist/index.html`):

| Visible text | URL |
| --- | --- |
| IronPulse docs | `https://github.com/JuggyBob/IronPulse/tree/main/docs` |
| Calculator Suite docs | `https://github.com/JuggyBob/CalculatorSuiteAndroid/tree/main/docs` |
| Discount Hunter docs | `https://github.com/JuggyBob/DiscountHunterAndroid/blob/main/README.md` |
| CodeScope docs | `https://github.com/JuggyBob/CodeScope/blob/main/README.md` |

Note the last two point at a README, not a `docs/` folder — the link text says “docs” generically. Only the first four of nine projects are listed; there is no “selected” qualifier in the visible copy (see risk R4).

**Connect cell (lines 46–53).** `nav[aria-label="Connect"]` contains:
1. `<ul>` with `GitHub profile → site.github` (`https://github.com/JuggyBob`) and `All repositories → https://github.com/JuggyBob?tab=repositories` (hard-coded literal, not from `site.ts`), both `target="_blank" rel="noopener noreferrer"`.
2. `<SocialLinks />` (line 52) with no props — the default, column variant. Two sibling `<ul>`s inside one `<nav>` is valid HTML and keeps GitHub links and social links visually separated by the component's `margin-top: 1rem`.

**Bottom bar (lines 56–59).** `<div class="footer-bottom hud-label text-faint">` with two spans:
- `© 2026 Ivan · JuggyBob` (author, alias, hard-coded year).
- `Nine independent projects. No tracking.` — current copy, described in section 2.5.

### 2.4 Grid CSS (cross-file, `src/styles/global.css`)

- `global.css:1167` `.site-footer { border-top: 1px solid var(--line); }` — separates footer from the preceding FinalCta section.
- `global.css:1170–1173` `.footer-grid { display: grid; gap: 1px; background: var(--line); }` — the hairline trick: the grid background is the line colour and each cell paints `var(--bg)` over it, leaving 1px seams. Same technique as `.grid-hairline`.
- `global.css:1175–1178` `.footer-cell { padding-block: 1.5rem; padding-inline: var(--gutter); background: var(--bg); }` — `--gutter` is `1.5rem`/`1.25rem` mobile, `2rem` at ≥640px.
- `global.css:1180–1184` `.footer-cell ul { margin-top: 1rem; display:flex; flex-direction:column; gap:0.6rem; }` — also applies to the social `<ul>` inside Connect; the component's scoped rules override `flex-direction`/`gap` in the compact variant.
- `global.css:1186–1188` `.footer-cell a { color: var(--muted); font-size: 0.875rem; }`.
- `global.css:1190` `.footer-brand .nav-logo { color: var(--ink-strong); }`.
- `global.css:1191–1193` `.footer-cell a:hover { color: var(--ink-strong); }`.
- `global.css:1194–1200` `.footer-bottom { padding-inline: var(--gutter); display:flex; flex-wrap:wrap; justify-content:space-between; gap:1rem; border-top:1px solid var(--line); padding-block:1rem; }`.
- `global.css:1260–1261` and `1269–1270`: at both `min-width: 768px` and `min-width: 1024px`, `.footer-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }` and `.footer-brand { grid-column: 1 / -1; }`. With five cells this yields a full-width brand row and a four-column row of Projects / Explore / Resources / Connect. Below 768px the grid has no explicit columns, so it is a single stacked column. `minmax(0, 1fr)` prevents long words (e.g. `coding.ivan2010@gmail.com`) from forcing a column wider than the rail.
- `global.css:1293` adds a transition to `.footer-cell a` for `color`, `background-color`, `text-decoration-color`, `transform` (all `120ms var(--ease)`).
- `global.css:1300–1301` adds `:hover`/`:focus-visible` underline with `text-decoration-color: var(--line-strong)` and `text-underline-offset: 3px`. Because `SocialLinks` anchors live inside `.footer-cell`, footer social links get this underline; the About-copy social links do not (see risk R6).
- `global.css` reduced-motion block at the end sets `transition-duration: 0.01ms !important` for all elements, covering footer links too.
- The global `:focus-visible { outline: 2px solid var(--accent-ink); outline-offset: 2px; }` gives keyboard focus to every footer and social link; the social component deliberately does not override the outline.

### 2.5 Current bottom-bar copy and the stale benchmark text

**Current (line 58):** `Nine independent projects. No tracking.` This matches `site.title`/`site.description` (`site.ts:4–6`, “nine independent software projects”) and the site-wide privacy claim; it is a portfolio statement, not a claim about any benchmark.

**Git-evidenced history of that span:**

| Commit | Bottom-bar text | What changed elsewhere in the same commit |
| --- | --- | --- |
| `f732953` (site rebuild) | `Hand-written, not an official benchmark. No Discord, no tracking.` | New `SiteFooter.astro`; four-project site replaced by nine-project site; no social links existed yet. |
| `30a5c1d` | `Original items, not an official benchmark. No tracking.` | `SocialLinks.astro` created and inserted at footer line 52; `site.ts` gained the two YouTube handles, the Discord user URL and the email. The `No Discord` clause was removed because a Discord **profile** link now exists. |
| `2e283bb` (current) | `Nine independent projects. No tracking.` | The remaining benchmark disclaimer was dropped; `aria-label="Projects"` → `"Footer projects"`; `index.astro` icon nav `"Projects"` → `"Project icons"`; social `aria-label` suffix and overflow safeguards added. |

**Why the stale benchmark text was removed (code-grounded):** after the nine-project rebuild there are no benchmark items presented at site/footer scope. Benchmark-style claims are scoped precisely where they belong:
- `index.astro:104–106`: “Where a tool has no graphical interface, I say so. Where a benchmark item is written in the style of an official suite, I say that too.”
- `projects.ts` Polymath entry: `licenseClass: 'No license specified'`, summary says items are “written in the style of well-known benchmarks, not taken from them”, and `note` says results are “single-machine observations rather than official scores”.
- `README.md:71`: “Benchmark-style items are described as original and unofficial … No Discord server or issue form is presented; the Discord link points to Ivan's own profile.”

Leaving “not an official benchmark” in the global footer would imply the whole portfolio is a benchmark submission, which is false and stale; the same commit also renamed the projects landmark to remove an ambiguous duplicate label. The word “original” was likewise no longer needed once every project's provenance is documented in its own copy.

---

## 3. `SocialLinks.astro` — component contract

### 3.1 Props and suffix logic (lines 1–10)

```
4  interface Props { compact?: boolean; }
8  const { compact = false } = Astro.props;
9  const suffix = compact ? ' (About Ivan)' : '';
```

- One optional boolean prop, default `false`.
- `compact` drives **two** things: (a) the CSS class `social-links--compact` on the `<ul>` (line 12) and (b) the ARIA suffix `' (About Ivan)'` appended to all four `aria-label`s (line 9). The suffix exists because `BaseLayout` always renders a default footer copy and `index.astro:111` renders a second copy on the same page; without it, a screen-reader link list would show two identical entries per destination. Built output confirms all eight names are distinct: e.g. `JuggyBob main YouTube channel (About Ivan)` vs `JuggyBob main YouTube channel`.
- Class string is `${`social-links ${compact ? 'social-links--compact' : ''}`}` — note the trailing space in the non-compact case (harmless, see risk R7).

### 3.2 The four links (lines 13–64)

| # | Lines | `href` (from `site.ts`) | Visible text | `aria-label` (with `suffix`) | Target/rel |
| --- | --- | --- | --- | --- | --- |
| 1 | 13–26 | `site.youtubeMain` = `https://youtube.com/@juggybob` (`site.ts:10`) | `YouTube · JuggyBob` | `JuggyBob main YouTube channel${suffix}` | `_blank` + `noopener noreferrer` |
| 2 | 27–40 | `site.youtubeCoding` = `https://youtube.com/@juggycode` (`site.ts:11`) | `YouTube · JuggyCode` | `JuggyCode coding YouTube channel${suffix}` | `_blank` + `noopener noreferrer` |
| 3 | 41–54 | `site.discord` = `https://discord.com/users/832759800076959785` (`site.ts:12`) | `Discord profile` | `JuggyBob on Discord${suffix}` | `_blank` + `noopener noreferrer` |
| 4 | 55–63 | `${`mailto:${site.email}`}` = `mailto:coding.ivan2010@gmail.com` (`site.ts:13`) | `coding.ivan2010@gmail.com` | `Email Ivan at ${site.email}${suffix}` | none (correct for `mailto:`) |

All four are `<li><a>…</a></li>` inside one `<ul>`; the list itself has no `aria-label` and is not a landmark — it inherits context from whichever parent renders it (`nav[aria-label="Connect"]` in the footer, the About section in `index.astro`). The external links consistently pair `target="_blank"` with `rel="noopener noreferrer"`, preventing `window.opener` access and referrer leakage; the email link correctly stays in the same context.

### 3.3 Inline SVG icons

- **YouTube ×2 (lines 20–22, 34–36):** identical 24×24 outline icon: `<rect x="2" y="5" width="20" height="14" rx="3">` (screen body) plus `<path d="M10 9.2 15 12l-5 2.8z" fill="currentColor" stroke="none">` (play triangle). `fill="none"`, `stroke="currentColor"`, `stroke-width="1.7"`.
- **Discord (lines 48–50):** 24×24 outline chat/game-controller-like glyph made of one rounded body path `M7.5 7.5h9a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3h-1l-1.5 2-1.5-2h-4l-1.5 2-1.5-2h-1a3 3 0 0 1-3-3v-3a3 3 0 0 1 3-3Z` and two eye dots `M9.5 12h.01M14.5 12h.01` with `stroke-width="2.4"` and `stroke-linecap="round"` on the parent `<svg>`.
- **Email (lines 57–59):** 24×24 `<rect x="3" y="5" width="18" height="14">` envelope plus fold path `m3 6 9 7 9-7`.
- Every icon carries `aria-hidden="true" focusable="false"`, so assistive tech reads only the `aria-label` and legacy browsers do not add the SVG to the tab order. This differs from the footer brand SVG, which has `aria-hidden="true"` but no `focusable="false"` (harmless in modern browsers).

### 3.4 Scoped CSS (lines 66–112)

**Default column variant (`social-links`, 67–95):**
- `display:flex; flex-direction:column; gap:0.6rem; margin-top:1rem` (67–72). In the Connect cell this `margin-top` sits alongside the global `.footer-cell ul { margin-top: 1rem }` — same value, so no double gap.
- `span { overflow-wrap: anywhere; min-width: 0; }` (73–76) — the overflow safeguard: `min-width:0` lets the flex-item span shrink below its intrinsic content width, and `overflow-wrap:anywhere` allows the long email/local-part to break mid-word rather than overflowing a narrow cell or the 80rem rail. This was added in `2e283bb` together with the ARIA suffix.
- `a { display:inline-flex; align-items:center; gap:0.55rem; color:var(--muted); font-size:0.875rem; line-height:1.35; transition: color 120ms var(--ease), transform 120ms var(--ease); }` (77–85).
- `svg { width:1.1rem; height:1.1rem; flex:none; }` (86–90) — icons never shrink and stay aligned with the label.
- `a:hover, a:focus-visible { color: var(--ink-strong); transform: translateX(2px); }` (91–95) — restrained 2px nudge plus contrast lift; keyboard and pointer get identical feedback.

**Compact row variant (`social-links--compact`, 96–106):**
- `flex-direction: row; flex-wrap: wrap; gap: 0.75rem 1.25rem;` — horizontal chips in the About cell, wrapping on narrow viewports. It overrides the global `.footer-cell ul` column rule only where the compact class is present (the About copy is not inside `.footer-cell`).
- `span { font-family: var(--font-mono); font-size: 0.6875rem; letter-spacing: 0.12em; text-transform: uppercase; }` — HUD-label styling consistent with the rest of the design system; visible text becomes `YOUTUBE · JUGGYBOB`, etc. The `aria-label` remains sentence case and is unaffected by CSS.

**Reduced motion (107–110):**
```
@media (prefers-reduced-motion: reduce) {
  .social-links a { transition: color 0.01ms; }
  .social-links a:hover,
  .social-links a:focus-visible { transform: none; }
}
```
The 2px translate is removed and the transition collapsed; color feedback remains instant. The global reduced-motion block in `global.css` independently forces `transition-duration: 0.01ms !important` on everything and disables `scroll-behavior: smooth`, so the component block is a belt-and-braces local guarantee (Astro scoping keeps it targeted at this component's anchors).

### 3.5 Theme variables and interaction summary

| Token | Value light / dark (`global.css:45–80`) | Use here |
| --- | --- | --- |
| `--muted` | `rgba(16,16,20,.62)` / `rgba(242,241,238,.62)` | Default social/footer link colour. |
| `--faint` | `rgba(16,16,20,.6)` / `rgba(242,241,238,.52)` | `.text-faint` headings and bottom-bar copy. |
| `--ink-strong` | `#000` / `#fff` | Hover/focus colour and brand logo; contrast-safe in both themes. |
| `--line` / `--line-strong` | hairline rgba values | Grid seams, footer borders, hover underline. |
| `--font-mono` | `'JetBrains Mono', ui-monospace, …` | `.hud-label` and compact social labels. |
| `--ease` | `cubic-bezier(0.16,1,0.3,1)` | 120ms colour/transform transitions. |
| `--gutter`, `--page` | `1.25–2rem`, `80rem` | Footer cell padding and rail width. |
| `--accent-ink` | `#1659c4` / `#74aaff` | Global `:focus-visible` outline. |

No component defines its own colours; switching `data-theme` on `<html>` (inline script in `BaseLayout.astro:50–62`, toggle in `SiteNav.astro`) recolours everything automatically.

---

## 4. Identity choices encoded in the links

**Discord is a personal profile, not an invite.** `site.ts:12` is `https://discord.com/users/832759800076959785` — the `/users/<snowflake-id>` form identifies one Discord account (id `832759800076959785`); invite URLs are `discord.gg/<code>` or `discord.com/invite/<code>`, which are absent from the repo. The visible label `Discord profile` (`SocialLinks.astro:52`) and accessible name `JuggyBob on Discord` (line 46) say the same thing. `README.md:71` states the policy explicitly: “No Discord server or issue form is presented; the Discord link points to Ivan's own profile.” This is why the earlier footer text `No Discord, no tracking` was invalid once the link was added in `30a5c1d`.

**Two YouTube channels.** `site.ts:10–11` defines two distinct handles: `@juggybob` and `@juggycode`. The component labels them as “main YouTube channel” (JuggyBob) and “coding YouTube channel” (JuggyCode) with distinct visible text (`YouTube · JuggyBob` / `YouTube · JuggyCode`). The code therefore presents one primary brand channel and one coding-focused channel, each with its own destination and accessible name; this separation is the only rationale recorded in the repository — there is no further note explaining the split, so no stronger claim should be made.

**Email.** `site.ts:13` = `coding.ivan2010@gmail.com`, rendered verbatim as visible text (line 61) and inside the accessible name (line 56). It is the only link without `target="_blank"`. A developer changing the email in `site.ts` updates both the `mailto:` href and both visible/accessible copies from one place.

---

## 5. Two instances, no duplicate landmarks/labels

- `BaseLayout.astro:100` renders `<SiteFooter />` on **every** page, so the default `SocialLinks` appears site-wide, inside `nav[aria-label="Connect"]`.
- `index.astro:111` renders `<SocialLinks compact />` in the second About cell (lines 100–112), directly after the two CTA buttons (107–110) and after the method paragraph (104–106). That is the only other instance in the codebase (verified by a repository-wide search for `SocialLinks`/`social-links`).
- On the home page both instances coexist in one document. `dist/index.html` confirms eight anchors with eight distinct accessible names: the four About names carry ` (About Ivan)`, the four footer names do not. The `suffix` in `SocialLinks.astro:9` is what prevents duplicate link names.
- Landmark naming was de-duplicated in the same commit (`2e283bb`): the footer's projects nav became `aria-label="Footer projects"` (line 21) while the homepage icon grid became `aria-label="Project icons"` (`index.astro:50`); they had previously both been `"Projects"`. The header nav is `"Main"` (`SiteNav.astro:19`), so the landmarks on the home page (`Main`, `Project icons`, `Footer projects`, `Explore`, `Resources`, `Connect`) are unambiguous.
- The About copy has no `<nav>` wrapper, so it adds no landmark at all; it is just a labelled list inside a `<section>` whose `SectionFrame` eyebrow reads `03 / About Ivan` (`index.astro:92`, `SectionFrame.astro`).
- Affected links were also checked on non-home routes: project/index/404 pages render only the footer copy, so no duplication exists there.

---

## 6. Bugs / defects / risks found (explicit)

No broken links, no build-time errors, and no *currently* duplicated accessible names were found; the four URLs resolve from `site.ts` and the footer links resolve from `projects.ts`, and `dist/index.html` shows the eight expected distinct names. The following concrete issues are nonetheless worth recording, with severity and proposed fixes.

**R1 — Accessible name does not contain the visible label (WCAG 2.5.3 “Label in Name”).** `SocialLinks.astro:18/24` (`YouTube · JuggyBob` vs `JuggyBob main YouTube channel`), `:32/38` (`YouTube · JuggyCode` vs `JuggyCode coding YouTube channel`), `:46/52` (`Discord profile` vs `JuggyBob on Discord`). Because `aria-label` replaces the accessible name, a voice-control user saying “click YouTube JuggyBob” or “click Discord profile” may not match the link. The email link (`:56/61`) is fine because the address is a substring of its label. **Severity: Low (accessibility nuance).** Proposed fix: keep the visible string verbatim inside the label, e.g. `${`YouTube · JuggyBob — main channel${suffix}`}` and `${`Discord profile — JuggyBob on Discord${suffix}`}`, or drop `aria-label` and add a visually hidden qualifier span.

**R2 — Styling variant conflated with location in the ARIA suffix.** `SocialLinks.astro:9` hard-codes `' (About Ivan)'` whenever `compact` is true. Any future `<SocialLinks compact />` on another page would be labelled “About Ivan” even though it is not in the About section. **Severity: Low (maintainability/accuracy risk).** Proposed fix: add an explicit `labelSuffix?: string` (or `context?: string`) prop and pass `' (About Ivan)'` only from `index.astro:111`; keep `compact` purely visual.

**R3 — No dedup guard for multiple non-compact instances.** `BaseLayout.astro:100` always renders a default copy; `SocialLinks.astro` has no uniqueness mechanism. Today only one default copy exists per page, but a second `<SocialLinks />` would produce four duplicate names (same URLs, same labels). **Severity: Low (future risk).** Proposed fix: require a `variant`/`id` prop for each placement, or assert uniqueness in a test that scans built HTML for duplicate `aria-label` values on anchors.

**R4 — Resources cell hard-codes the first four of nine projects.** `SiteFooter.astro:40` uses `projects.slice(0, 4)`, a residue of the original four-app site; the visible heading is just “Resources” (line 38), so readers cannot tell this is a selection. Two of the four “docs” links are README files, not doc folders (see section 2.3). **Severity: Low (stale information architecture).** Proposed fix: render all nine docs links, or rename the cell to “Selected docs” with an explicit criterion (e.g. projects that actually publish a `docs/` tree).

**R5 — Hard-coded copyright year.** `SiteFooter.astro:57` contains `© 2026` as static text; the site is a static build that will be redeployed in later years, and the year will silently become wrong. **Severity: Low.** Proposed fix: `const year = new Date().getFullYear();` in frontmatter and `© ${year} Ivan · JuggyBob`.

**R6 — Footer-only underline inconsistency on social links.** `global.css:1300–1301` styles `.footer-cell a:hover`/`:focus-visible` with an underline; the component's own hover rules (`SocialLinks.astro:91–95`) never set `text-decoration`, so social links underline in the footer but not in the About copy, even though both use the same markup. **Severity: Info/Low (visual inconsistency).** Proposed fix: scope the footer underline to its own link list (e.g. `.footer-cell > ul > li > a`) or give `.social-links a` the same underline treatment in both variants.

**R7 — Trailing space in generated class attribute.** `SocialLinks.astro:12` emits `class="social-links "` for the non-compact variant (confirmed in `dist/index.html`). **Severity: Info (cosmetic).** Proposed fix: build the class list with `.filter(Boolean).join(' ')` or use `class:list={['social-links', compact && 'social-links--compact']}`.

**R8 — Hard-coded “All repositories” URL outside the data layer.** `SiteFooter.astro:50` embeds `https://github.com/JuggyBob?tab=repositories` literally while `site.github` is the single source of truth for the profile URL (and `site.githubHandle` exists in `site.ts:9`). A handle change would need edits in two places. **Severity: Info.** Proposed fix: derive it as `${`${site.github}?tab=repositories`}`.

**Non-findings (verified, not bugs):** all external links correctly use `rel="noopener noreferrer"`; the `mailto:` link correctly omits `target`; all SVGs are `aria-hidden`/`focusable="false"`; the five grid cells fit the 4-column desktop layout because the brand spans `1 / -1`; `overflow-wrap:anywhere` + `min-width:0` prevent email overflow; keyboard focus uses the global `--accent-ink` outline; reduced-motion is handled both locally and globally; the footer is present on all routes via `BaseLayout`; and no duplicate landmark labels remain after `2e283bb`.

---

## 7. Verification notes

- Every code claim above was checked against the current source files (`SiteFooter.astro` 61 lines, `SocialLinks.astro` 112 lines) with explicit line numbers.
- Rendered behaviour was cross-checked against `dist/index.html`: compact About labels carry ` (About Ivan)`, footer labels do not; footer nav labels are `Footer projects`, `Explore`, `Resources`, `Connect`; bottom bar reads `Nine independent projects. No tracking.`; the four social URLs and visible strings match `site.ts`.
- History was read from `git log -p -S'benchmark'` over commits `f732953`, `30a5c1d`, `2e283bb`; rationale statements are tied to those diffs and to `README.md:71`, not to unverified intent.
- Only this document was written; no source, config, or build output was modified.
