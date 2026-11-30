05 — Navigation & Menu (`src/components/SiteNav.astro`)

> Code-archaeology note. Everything below is derived from the source at the current
> HEAD (`2e283bb` "fix: polish portfolio animations and responsive styling").
> Primary sources: `src/components/SiteNav.astro` (134 lines), `src/data/site.ts`
> (21 lines). Cross-file evidence from `src/styles/global.css`,
> `src/layouts/BaseLayout.astro`, `src/pages/index.astro`, `src/pages/apps/[slug].astro`
> and `src/components/SectionFrame.astro`. Line numbers are 1-based and refer to the
> file named in the heading. This document is read-only archaeology; no source was
> changed.

---

## 1. Scope and component role

`SiteNav.astro` is the single global site header. It is imported exactly once, in
`BaseLayout.astro:3`, and emitted at `BaseLayout.astro:98` (`<SiteNav />`), i.e.
between the "skip to content" link and `<main id="main">`. Because every page
(`index.astro`, `apps/index.astro`, `apps/[slug].astro`, `404.astro`) extends
`BaseLayout`, the nav is present on every route and is the only persistent
navigation surface besides the footer.

The component owns three distinct concerns, all in one file:

| Concern | Implementation | Lines |
|---|---|---|
| Presentation / layout | HTML + `global.css` navigation block | 9–55 (markup), global.css 473–603 |
| Active-link semantics | `isActive()` in frontmatter, `aria-current` in markup | 4–6, 22, 50 |
| Behaviour (theme + mobile menu) | one component `<script>` (module) | 88–134 |
| Burger X animation | component-scoped `<style>` | 57–86 |

There is **no** client framework and **no** shared store. All state lives in the
DOM: `document.documentElement.dataset.theme`, `data-nav-js`, the toggle's
`aria-expanded`, the panel's `hidden` / `inert` / `data-open` attributes, and
`localStorage['jb-theme']`.

---

## 2. Navigation data model — `src/data/site.ts`

`site.ts` exports two frozen objects. The nav consumes both:

`site` (lines 1–15) — `as const`:
- `name: 'JuggyBob'` (line 2) → logo text (SiteNav:16) and logo `aria-label`
  (SiteNav:11, `aria-label={${site.name} — home}` i.e. "JuggyBob — home").
- `github: 'https://github.com/JuggyBob'` (line 8) → GitHub cell `href`
  (SiteNav:30). Note the *accessible name* is hard-coded as "JuggyBob on
  GitHub" rather than derived from `site.githubHandle` (line 9), even though
  that field exists.
- Other fields (`author`, `title`, `description`, `tagline`, `url`, social
  handles) are used by `BaseLayout`, `SocialLinks`, etc., not by the nav.

`navLinks` (lines 17–21):

| # | `href` | `label` | Rendered where |
|---|---|---|---|
| 1 | `/` | `Home` | desktop `.nav-link` (SiteNav:22) + mobile panel link (SiteNav:50) |
| 2 | `/apps/` | `Projects` | same |
| 3 | `/#about` | `About` | same |

This array is the **single source of truth** for both desktop and mobile link
sets; there is no duplicated link list in the component today. The `/apps/`
"Projects" entry and the separate "Browse all nine projects" button (SiteNav:53)
are deliberately separate constructs — see §9.

---

## 3. Frontmatter: `current` and `isActive()`

`SiteNav.astro:4–6`:

```ts
const current = Astro.url.pathname;
const isActive = (href: string) =>
  href === '/' ? current === '/' : href === '/apps/' ? current.startsWith('/apps/') : false;
```

### 3.1 Exact semantics

- `current` is the **pathname only** — no query string, no hash. It is captured
  at build time (static output, `build.format: 'directory'`,
  `trailingSlash: 'ignore'` in `astro.config.mjs`).
- Branch 1 — `href === '/'`: active only when `current === '/'` (exact match).
- Branch 2 — `href === '/apps/'`: active when `current` *starts with* `/apps/`.
  This intentionally covers both the index (`/apps/`) and every generated detail
  page from `getStaticPaths()` in `apps/[slug].astro` — e.g.
  `/apps/androidforge/`, `/apps/polymath/`. So on a project page the "Projects"
  link is the highlighted section, which is the correct information architecture
  (detail pages belong to the Projects section).
- Branch 3 — **every other href returns `false`**. This includes `/#about`
  (the "About" nav entry) and any future hash or external link. Consequence: the
  "About" link can never receive `aria-current="page"` — see BUG-1.

### 3.2 Active-state matrix

| Route | Home `/` | Projects `/apps/` | About `/#about` |
|---|---|---|---|
| `/` | `aria-current="page"` | – | – (never) |
| `/apps/` | – | `aria-current="page"` | – |
| `/apps/<slug>/` | – | `aria-current="page"` | – |
| `/404` (or any other path) | – | – | – |

### 3.3 How `aria-current` is applied

- Desktop: `SiteNav.astro:22` —
  `<a class="nav-link" href={${link.href}} aria-current={${isActive(link.href) ? 'page' : undefined}}>`.
  Astro omits the attribute entirely when the value is `undefined`, so inactive
  links carry no `aria-current` at all.
- Mobile: `SiteNav.astro:50` — same ternary on each `<a class="hud-label">`
  inside `.mobile-nav`.
- The CTA (`SiteNav:41`) and the mobile CTA button (`SiteNav:53`) are **not**
  passed through `isActive()`; they never get `aria-current`.
- Styled consequences in `global.css`:
  - `524–528`: `.nav-link:hover span`, `:focus-visible span`, and
    `[aria-current='page'] span` share `background: var(--bg-sunken)` +
    `color: var(--ink-strong)`.
  - `530–532`: active desktop link additionally gets
    `box-shadow: inset 0 -2px 0 var(--accent-ink)` (an underline).
  - `588–592`: equivalent hover/focus/active for `.mobile-nav a:not(.btn)`.
  - `594–596`: active mobile link gets `box-shadow: inset 2px 0 0 var(--accent-ink)`
    (a left bar, matching the vertical list).
- `aria-current="page"` here is a **build-time** decision. There is no
  scroll-spy; the "About" section being in view does not change the nav state.

---

## 4. Markup, element by element

### 4.1 Root header — `SiteNav.astro:9`

`<header class="site-nav" data-site-nav>`

- `.site-nav`: sticky top bar (`global.css:474–483`): `position: sticky; top: 0;`
  `z-index: 50`, `width: 100%`, `min-height: var(--nav-h)` (3rem,
  `global.css:68`), `border-bottom: 1px solid var(--line)`,
  `background: color-mix(in srgb, var(--bg) 95%, transparent)`,
  `backdrop-filter: blur(12px)`. The semi-transparent + blur treatment means
  content scrolls *under* the bar.
- `data-site-nav`: a hook that is **not referenced anywhere else in `src/`**
  (verified by `git grep`). It is inert today — either a future extension point
  or a leftover. Documented so nobody assumes it drives behaviour.

### 4.2 `.nav-inner` — line 10

`<div class="nav-inner">` — flex row, `align-items: stretch`,
`justify-content: space-between`, `min-height: var(--nav-h)`,
`max-width: var(--page)` (80rem, `global.css:69`), `margin-inline: auto`, and
vertical hairlines `border-inline: 1px solid var(--line)`
(`global.css:484–491`). Three children: logo, `nav`, `.nav-right`.

### 4.3 Logo — lines 11–17

`<a class="nav-logo" href="/">`; its `aria-label` is the template literal `${site.name} — home` (renders "JuggyBob — home").

- `aria-label` overrides the visible text for screen readers, producing
  "JuggyBob — home". The em dash is a literal `—` in source.
- Contains an inline SVG (line 12) with `viewBox="0 0 32 32"`, `fill="none"`,
  and `aria-hidden="true"` — a diamond outline with a plus sign, drawn by two
  `<path>` elements using `stroke="currentColor"`, `stroke-width="2.2"`.
- `global.css:493–507`: `display:flex`, `align-items:center`, `gap:.5rem`,
  `padding-inline:1rem`, `border-right: 1px solid var(--line)`,
  `font-family: var(--font-display)`, `font-weight: 750`,
  `font-stretch: 125%`, `letter-spacing: -.04em`,
  `color: var(--ink-strong)`; SVG sized `1.1rem × 1.1rem`.
- Visible text `<span>{${site.name}}</span>` (line 16).
- The same `.nav-logo` class is reused in `SiteFooter` (`global.css:1190`
  ensures `color: var(--ink-strong)` there).

### 4.4 Desktop link list — lines 19–27

`<nav class="nav-links" aria-label="Main">`

- `aria-label="Main"` gives the landmark an accessible name ("Main"), so AT can
  distinguish it from other navigation landmarks (the footer has its own).
- It is a `<nav>` landmark containing a map, **not** a `<ul>`; the links are
  bare `<a>` elements wrapped in the Astro expression block. Semantically this
  is a list of links without list markup — acceptable, but a `<ul>` would give
  item counts to screen readers (informational note, not a defect).
- Each `.nav-link` (`global.css:513–532`): `display:flex`,
  `align-items:center`, `padding: 0 .85rem`, `color: var(--muted)`,
  `border-left: 1px solid var(--line)`. Its inner `<span class="hud-label">`
  has `padding: .15rem .35rem` and a 120ms colour/background transition; the
  active/hover/focus background is applied to the **span**, not the anchor, which
  keeps the highlight inside the hairline grid.
- `.hud-label` (`global.css:~180–188`): mono font (`var(--font-mono)`),
  `.6875rem`, `letter-spacing: .15em`, `text-transform: uppercase`, weight 500.
- Visibility: `.nav-links { display:none }` by default (`global.css:509–512`),
  switched to `display:flex` only at `min-width:768px` (`global.css:1253`).

### 4.5 `.nav-right` — line 29

`<div class="nav-right">` — `display:flex; align-items:stretch;
margin-left:auto` (`global.css:533–536`). This pushes the utility cluster to the
far right of the bar. Children, in DOM order:

1. **GitHub cell — lines 30–34.**
   `<a class="nav-cell" href={${site.github}} target="_blank" rel="noopener noreferrer" aria-label="JuggyBob on GitHub">`
   - `target="_blank"` + `rel="noopener noreferrer"`: new tab with both
     referrer and `window.opener` protection (correct security pairing).
   - `aria-label` supplies the accessible name; the SVG is `aria-hidden="true"`.
   - Inline SVG: `width="17" height="17" viewBox="0 0 16 16" fill="currentColor"`,
     single `<path>` containing the full GitHub mark.
2. **Theme toggle — lines 35–40.**
   `<button class="nav-cell" type="button" data-theme-toggle aria-label="Switch colour theme">`
   - `type="button"` prevents implicit form submission.
   - `data-theme-toggle`: JS selector hook (SiteNav:123).
   - Static `aria-label`. No `aria-pressed`, no dynamic label — see BUG-4.
   - Inline SVG: `width="17" height="17" viewBox="0 0 16 16"`,
     `fill="none" stroke="currentColor" stroke-width="1.4"`,
     `stroke-linecap="round"`, `aria-hidden="true"`; a sun (circle r=3 at 8,8
     plus eight rays). The icon **does not change** with theme — only the
     `data-theme` on `<html>` changes.
3. **CTA — line 41.**
   `<a class="nav-cta hud-label" href="/#projects">Explore</a>`
   - No `aria-label`; accessible name is the visible text "Explore".
   - `.nav-cta` (`global.css:552–563`): `display:none` by default (mobile),
     `display:flex` at `≥768px` (`global.css:1254`), `align-items:center`,
     `padding-inline:1.25rem`, `border-left: 1px solid var(--line)`,
     `background: var(--invert-bg)`, `color: var(--invert-fg)`,
     `transition: opacity 150ms ease, transform 120ms var(--ease)`,
     `:hover { opacity:.8 }`, `:active { opacity:.7; transform: translateY(1px) }`
     (`global.css:1287`). It is the only inverted (solid, high-contrast) cell in
     the bar. See §9 for why it points at `/#projects`.
   - `aria-disabled='true'` styling exists for `.nav-cta` at `global.css:278`,
     but the component never sets that attribute — a generic shared rule.
4. **Hamburger — lines 42–44.**
   `<button class="nav-cell nav-toggle" type="button" data-nav-toggle aria-expanded="false" aria-controls="mobile-nav" aria-label="Open main menu">`
   - `.nav-cell` gives it the same 3rem square, hairline-left, centred-icon
     treatment; `.nav-toggle` is the extra class used by CSS.
   - ARIA: `aria-expanded="false"` (initial, matches `hidden` panel),
     `aria-controls="mobile-nav"` (points at the panel `id`),
     `aria-label="Open main menu"`. All three are synchronised by `setOpen()`
     (the label and expanded state) — see §6.
   - Inside: `<span class="burger" aria-hidden="true"><span></span><span></span><span></span></span>`.
     The outer span is the animated icon; it and its three children are hidden
     from AT because the button's `aria-label` is the accessible name.
   - Visibility: `.nav-toggle { display:none }` at `≥768px`
     (`global.css:1255`) and, crucially, also when JS is absent
     (`global.css:1249` — see §8).

### 4.6 Mobile panel — lines 47–54

`<div class="mobile-nav" id="mobile-nav" data-mobile-nav hidden>`

- `id="mobile-nav"` is the `aria-controls` target.
- `data-mobile-nav`: JS selector hook (SiteNav:90).
- `hidden`: native hiding in the server-rendered HTML, so a no-JS browser that
  never runs the module still gets a correct initial state; CSS overrides it in
  the explicit no-JS fallback (§8).
- Content: `navLinks.map(...)` → three `<a class="hud-label" href=... aria-current=...>`
  (lines 49–51) followed by one CTA
  `<a class="btn btn--primary btn--wide hud-label" href="/apps/">Browse all nine projects</a>`
  (line 53). The button class combo means: inverted primary button
  (`global.css:269–276`), full width (`.btn--wide`, `global.css:311`), mono
  uppercase HUD typography.
- It is **not** a `<nav>` landmark and has no `role="dialog"` / `aria-modal`;
  it behaves as a disclosure controlled by the button. No focus trap is present
  (see BUG-5).
- Styling (`global.css:564–603`): solid `background: var(--bg)`,
  `border-top: 1px solid var(--line)`, `max-height: calc(100svh - var(--nav-h))`,
  `overflow-y: auto`, `overflow-x: hidden`, initial `opacity:0` +
  `transform: translateY(-6px)`, and a 220ms `var(--ease)` transition on both.
  Links (excluding `.btn`) are full-width rows: `min-height:48px`,
  `padding: .85rem var(--gutter)`, `display:flex`, `align-items:center`,
  `border-bottom: 1px solid var(--line)`, `color: var(--muted)`, 120ms hover
  transitions. CTA button: `width: calc(100% - 2*var(--gutter))`,
  `margin: 1rem var(--gutter)`. Focus ring on links uses an **inset**
  outline (`outline-offset:-2px`, `global.css:601–603`) so it is not clipped by
  the panel edge.
- Positioning: at `max-width:767px` only, `position: absolute; top: 100%;
  inset-inline: 0; z-index: 49` (`global.css:1247`), i.e. an overlay directly
  below the sticky header (which is `z-index:50`). At `≥768px`:
  `display:none` (`global.css:1256`) — the panel can never be reached on
  desktop, and the desktop nav links/CTA take over.

---

## 5. Theme toggle script — `SiteNav.astro:123–133`

```ts
const themeToggle = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
themeToggle?.addEventListener('click', () => {
  const root = document.documentElement;
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  const meta = document.querySelector<HTMLMetaElement>('meta[data-theme-color]');
  if (meta) meta.content = next === 'dark' ? '#101014' : '#f2f1ee';
  try {
    localStorage.setItem('jb-theme', next);
  } catch {}
});
```

Sequence on every click:

1. **Read the canonical state** from `document.documentElement.dataset.theme`.
   This attribute is set by the `is:inline` head script in
   `BaseLayout.astro:64–92`, so the flip is correct regardless of whether the
   initial value came from `?theme=`, `localStorage`, or the system preference.
2. **Flip binary**: strict `=== 'dark'` → `'light'`, else → `'dark'`. Any
   unexpected value is treated as light. There is no "system"/auto third state.
3. **Apply immediately** by writing `data-theme` back to `<html>`. CSS in
   `global.css:74–103` (`:root[data-theme='dark']`) swaps all custom properties
   (`--bg`, `--ink`, `--line`, `--invert-bg`, etc.) synchronously — no async
   work, no flash. Note `color-scheme` is also toggled there.
4. **Sync browser chrome colour**: the `<meta name="theme-color" data-theme-color>`
   (`BaseLayout.astro:45`) has its `content` updated to `#101014` (dark) or
   `#f2f1ee` (light). These are exactly the values the head script uses
   (`BaseLayout.astro:83`). Note the dark theme-color (`#101014`) is slightly
   darker than the CSS dark `--bg` (`#121316`, `global.css:75`) — a deliberate
   chrome-vs-content distinction, not a mismatch to "fix".
5. **Persist** to `localStorage['jb-theme']` under key `jb-theme`, wrapped in an
   empty `try { } catch {}` so blocked/disabled storage (Safari private mode,
   sandboxed iframes) degrades silently. The next page load reads it at
   `BaseLayout.astro:74`.

### 5.1 Interaction with `?theme=` (BaseLayout head script)

`BaseLayout.astro:73–83` computes precedence:

```ts
const forced = new URLSearchParams(location.search).get('theme');
const stored = localStorage.getItem('jb-theme');
const system = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
document.documentElement.dataset.theme =
  forced === 'light' || forced === 'dark' ? forced
  : stored === 'light' || stored === 'dark' ? stored
  : system;
const meta = document.querySelector('meta[data-theme-color]');
if (meta) meta.content = document.documentElement.dataset.theme === 'dark' ? '#101014' : '#f2f1ee';
```

Precedence: **valid `?theme=` param > valid stored value > OS colour scheme**.
The whole block is wrapped in `try/catch` (line 72/85) for environments where
`localStorage` throws. Because it is `is:inline` in `<head>`, it runs before
first paint, preventing a theme flash. The static fallback in the HTML is
`<html lang="en" data-theme="dark">` (`BaseLayout.astro:37`) plus the dark
theme-color meta — so no-JS visitors always get dark, and JS visitors get the
resolved theme before paint.

**The toggle does not touch the URL.** If a visitor arrives via `?theme=light`
and clicks to dark, `localStorage` becomes `dark` but the query string still
says `theme=light`; reloading that URL re-forces light. See BUG-2.

---

## 6. Hamburger script in full — `SiteNav.astro:88–121`

Verbatim (line numbers in the left margin):

```
88  <script>
89    const toggle = document.querySelector<HTMLButtonElement>('[data-nav-toggle]');
90    const panel  = document.querySelector<HTMLElement>('[data-mobile-nav]');
91    if (toggle && panel) {
92      document.documentElement.dataset.navJs = '1';
93      let closeTimer = 0;
94      const setOpen = (open: boolean) => {
95        toggle.setAttribute('aria-expanded', String(open));
96        toggle.setAttribute('aria-label', open ? 'Close main menu' : 'Open main menu');
97        window.clearTimeout(closeTimer);
98        if (open) {
99          panel.hidden = false;
100         panel.inert = false;
101         requestAnimationFrame(() => { panel.dataset.open = 'true'; });
102       } else {
103         panel.dataset.open = 'false';
104         panel.inert = true;
105         const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
106         closeTimer = window.setTimeout(() => { panel.hidden = true; }, reduced ? 0 : 220);
107       }
108     };
109     toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
110     panel.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
111     const desktop = window.matchMedia('(min-width: 768px)');
112     const closeOnDesktop = () => { if (desktop.matches) setOpen(false); };
113     desktop.addEventListener('change', closeOnDesktop);
114     window.addEventListener('pageshow', (event) => { if (event.persisted) setOpen(false); });
115     document.addEventListener('keydown', (event) => {
116       if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
117         setOpen(false);
118         toggle.focus();
119       }
120     });
121   }
```

### 6.1 Line-by-line behaviour

- **89–91 — guarded lookup.** Both elements must exist. Because the component
  owns both, the guard is defensive (e.g. if someone strips the panel from a
  partial render). If either is missing, *both* the nav script and its
  `data-nav-js` flag are skipped — which matters for the CSS fallback (§8): the
  hamburger would stay visible but do nothing if only the toggle existed. In the
  shipped markup both always exist, so this is theoretical.
- **92 — `data-nav-js` flag.** `<html data-nav-js="1">` is the handshake with
  `global.css:1249–1250`: JS present ⇒ the hamburger is usable and the panel may
  be hidden; JS absent ⇒ hamburger hidden, panel forced visible. It is set at
  the top of the guard, before listeners are attached, so the CSS switches as
  soon as the module executes.
- **93 — `closeTimer`.** A single mutable handle for the delayed `hidden=true`.
  Cleared on *every* `setOpen()` call (line 97), which makes rapid
  open→close→open sequences safe: a pending hide cannot fire after a re-open.
- **94–96 — state mirror.** `aria-expanded` and `aria-label` are derived from
  the same boolean, so the disclosure state and its accessible name can never
  disagree: `true` → "Close main menu", `false` → "Open main menu".
  `aria-controls` is static in markup and needs no sync.
- **98–101 — open path.** Order is deliberate:
  1. `panel.hidden = false` — makes the element renderable;
  2. `panel.inert = false` — removes inertness so its links are focusable;
  3. `requestAnimationFrame(...)` → `panel.dataset.open = 'true'` — flips the
     attribute in a **later frame**, which is what allows CSS to animate from
     `opacity:0; transform:translateY(-6px)` (`global.css:568–571`) to
     `opacity:1; transform:none` (`global.css:574–576`). Setting it in the same
     task would collapse the transition.
- **102–107 — close path.** Mirror order, with the reverse timing trick:
  1. `data-open='false'` starts the 220ms fade/slide-out immediately;
  2. `inert = true` immediately removes panel links from the tab order and hit
     testing — so an invisible-but-still-rendered panel is not interactive;
  3. `hidden = true` is **deferred** by 220ms (or 0ms under
     `prefers-reduced-motion: reduce`, read via `matchMedia` at line 105) so the
     CSS transition has time to complete before the element is removed from
     layout. The 220ms number matches the `transition: opacity 220ms …,
     transform 220ms …` on `.mobile-nav` (`global.css:572`).
  - `inert` is a native property (Chrome 102+, Firefox 112+, Safari 15.5+); in
    older engines assigning it is a harmless expando and `hidden` +
    `aria-expanded` still do the real work.
- **109 — toggle click.** Reads `aria-expanded` as the state store and flips it
  (`!== 'true'`). Using the DOM attribute rather than a JS boolean means the
  markup's initial `"false"` is authoritative on first click.
- **110 — link-click close.** Every `<a>` in the panel (the three nav links and
  the CTA button-link) closes the menu. This is essential because clicking a
  same-page hash (Home `/`, About `/#about`) does not cause a full navigation
  that would reset the DOM. For the `/apps/` links a full load follows anyway,
  but closing first avoids a stuck-open panel on the outgoing page / bfcache
  return.
- **111–113 — desktop breakpoint guard.** `matchMedia('(min-width: 768px)')`
  matches the CSS breakpoint where `.nav-toggle` and `.mobile-nav` are hidden
  (`global.css:1255, 1256`). On `change` into desktop, `setOpen(false)` runs
  so state does not remain "open" while the UI is invisible. This is a reset, not
  a visual action (the panel is `display:none` at that width anyway).
- **114 — bfcache / pageshow.** `event.persisted === true` identifies a
  back-forward-cache restore. Browsers restore DOM state (including
  `aria-expanded`, `hidden`, `data-open`) on bfcache, so the menu could come
  back open with no JS execution of the original listeners' prior state; this
  handler forces it closed. Pairs with the link-click close at line 110.
- **115–120 — Escape.** Document-level `keydown`; only acts when
  `aria-expanded === 'true'`, so it cannot interfere with other UI. Calls
  `setOpen(false)` and then `toggle.focus()` to return focus to the control
  that opened the panel — the standard disclosure keyboard pattern. There is no
  focus trap (BUG-5).

### 6.2 State machine summary

| State | `aria-expanded` | `aria-label` | `hidden` | `inert` | `data-open` |
|---|---|---|---|---|---|
| Initial (SSR) | `"false"` | "Open main menu" | present | absent | absent |
| Opening (frame 0) | `"true"` | "Close main menu" | `false` | `false` | absent → set in rAF |
| Open | `"true"` | "Close main menu" | `false` | `false` | `"true"` |
| Closing (0–220ms) | `"false"` | "Open main menu" | `false` | `true` | `"false"` |
| Closed | `"false"` | "Open main menu" | `true` | `true` | `"false"` |

---

## 7. Burger CSS animation — `SiteNav.astro:57–86`

Component-scoped `<style>` (Astro scopes selectors automatically, except the
attribute-prefixed ones which still compile with a scope class):

```css
.burger { display:flex; flex-direction:column; gap:3px; width:16px; padding-block:2px; }
.burger span { display:block; width:100%; height:1.5px; background:currentColor;
               transform-origin:center; transition:transform 260ms var(--ease), opacity 160ms linear; }
[data-nav-toggle][aria-expanded='true'] .burger span:nth-child(1) { transform:translateY(4.5px) rotate(45deg); }
[data-nav-toggle][aria-expanded='true'] .burger span:nth-child(2) { transform:scaleX(0); opacity:0; }
[data-nav-toggle][aria-expanded='true'] .burger span:nth-child(3) { transform:translateY(-4.5px) rotate(-45deg); }
@media (prefers-reduced-motion: reduce) { .burger span { transition:none; } }
```

- Three spans are 1.5px tall with 3px gaps. Their centres are therefore 4.5px
  apart (1.5 + 3). `translateY(±4.5px)` brings the outer bars onto the middle
  bar's centre, and the ±45° rotations cross them into an "X". The middle bar
  collapses via `scaleX(0)` and `opacity:0`.
- `transform-origin: center` is required for the rotations to pivot on the
  bar's midpoint.
- `currentColor` inherits the `.nav-cell` colour (`var(--muted)`, flipping to
  `var(--ink-strong)` on hover/focus per `global.css:538–551`), so the burger
  follows the theme automatically.
- Timings: **transform 260ms** using `var(--ease)` (`cubic-bezier(.16,1,.3,1)`,
  `global.css:71`) and **opacity 160ms linear** — the middle bar fades faster
  than the outer bars rotate, avoiding a "thick X" moment.
- `prefers-reduced-motion`: the local rule at lines 83–85 removes the burger
  transition; the global reduced-motion block (`global.css:1303–1322`) also
  forces all transitions to `0.01ms`. The **transforms still apply**, so the
  icon still becomes an X — just instantly. Correct behaviour.
- The icon is pure CSS; the earlier SVG hamburger (`M2 4h12M2 8h12M2 12h12`)
  was replaced in `2e283bb`.

---

## 8. Mobile panel CSS ↔ logic relationship / no-JS fallback

The panel is a coordination point between three files:

1. **Server HTML** (`SiteNav:47`): `hidden` present → closed by default.
2. **JS** (`SiteNav:92`): sets `<html data-nav-js="1">` → declares JS control.
3. **CSS** (`global.css:1247–1250` and `1253–1256`): switches layouts at 768px
   and implements the no-JS escape hatch:

```css
@media (max-width: 767px) {
  .mobile-nav { position:absolute; top:100%; inset-inline:0; z-index:49; }
  /* Without the menu script, keep the panel usable rather than stranding nav. */
  html:not([data-nav-js]) .nav-toggle { display:none; }
  html:not([data-nav-js]) .mobile-nav[hidden] { display:block; opacity:1; transform:none; }
}
@media (min-width: 768px) {
  .nav-links { display:flex; }
  .nav-cta { display:flex; }
  .nav-toggle { display:none; }
  .mobile-nav { display:none; }
}
```

- **With JS**: `data-nav-js` exists, so the `:not()` rules are inert. The panel
  is an absolutely positioned overlay below the sticky header (`z-index:49` vs
  header `50`), fading via `data-open`. Its height is capped at
  `100svh - var(--nav-h)` with internal scrolling (`global.css:566–567`), so it
  cannot overflow the viewport.
- **Without JS**: the `hidden` attribute is overridden by a higher-specificity
  rule, forcing `display:block; opacity:1; transform:none`. The hamburger is
  hidden because it would be non-functional. Result: all three nav links + the
  CTA are always visible on mobile. This is a deliberate "never strand the nav"
  trade-off, but because the panel is positioned `absolute` over the page with a
  solid `background: var(--bg)`, it permanently covers the top of the content —
  see BUG-6.
- **At desktop**: both nav systems converge — `.nav-links` and `.nav-cta`
  become visible, `.nav-toggle` and `.mobile-nav` are removed from layout. The
  JS breakpoint listener (line 111–113) keeps the ARIA state honest if the user
  rotates/resizes across 768px while the menu is open.
- **Focus ring**: the global `:focus-visible` rule (`global.css:164–166`, 2px
  `var(--accent-ink)` outline, 2px offset) is refined for mobile panel links at
  `global.css:601–603` to `outline-offset:-2px`, keeping the ring inside the
  row. Buttons use the global ring.
- **Touch targets**: `.mobile-nav a:not(.btn) { min-height:48px }`
  (`global.css:581`) and `.nav-cell { width:3rem }` (`global.css:540`,
  48px) meet the common 48px touch-target guidance. The burger's own painted
  area is only 16px wide, but the 48px button around it is the actual target.
- **Themed background**: `background: var(--bg)` (`global.css:570`) plus the
  `[data-theme='dark']` overrides in `global.css:74–103` mean the panel tracks
  the theme toggle with no extra JS. The `--gutter` var is 1.5rem / 1.25rem /
  2rem at different widths (`global.css:70, 1224, 1238`), which the panel's
  padding/margins inherit.

---

## 9. Why the CTA says "Explore" → `/#projects`, and the duplicate-CTA history

### 9.1 Current state

- Desktop CTA: `SiteNav:41` — `<a class="nav-cta hud-label" href="/#projects">Explore</a>`.
- Mobile CTA: `SiteNav:53` — `<a class="btn btn--primary btn--wide hud-label" href="/apps/">Browse all nine projects</a>`.
- `/#projects` resolves to `<SectionFrame id="projects">` on the homepage
  (`index.astro:41`), which contains the curated "The projects" catalogue: intro
  copy, the nine-icon `.icon-grid`, and the nine `AppCard`s. `SectionFrame`
  places the `id` on the `<section>` itself (`SectionFrame.astro:10`:
  `<section class="section" id={${id}} ...>`). Anchoring works with smooth
  scrolling and `scroll-padding-top: calc(var(--nav-h) + 1rem)`
  (`global.css:125`), so the section heading is not hidden under the sticky bar.
- Rationale visible in the code: the "Projects" nav link **already** goes to
  `/apps/` (the full index). Making the CTA also go to `/apps/` would be a
  second, visually louder link to the exact same destination. Repointing it to
  the homepage's featured catalogue gives the CTA a distinct job ("jump into the
  showcase") and reuses the site's established "Explore" vocabulary (cf.
  `index.astro:28` "Explore all nine projects", and the repeated "Explore"
  section labels on `index.astro` and `apps/[slug].astro`).

### 9.2 Git archaeology — the evolution

Three commits touched `SiteNav.astro`:

| Commit | What changed in nav |
|---|---|
| `f732953` "Rebuild the portfolio around all nine projects" | Original rebuild. Desktop CTA was `<a class="nav-cta hud-label" href="/apps/">Projects</a>` — same destination as the "Projects" nav link. Mobile panel rendered `[...navLinks, { href:'/apps/', label:'All projects' }]` **plus** the "Browse all nine projects" button → `/apps/`. That meant **three** panel links to `/apps/` ("Projects", "All projects", the button) and no `isActive`/`aria-current` at all. Hamburger was a static SVG, no `data-nav-js`, no close timer. |
| `30a5c1d` "Refine portfolio: live stars, accurate licences, galaxy animation and social links" | Introduced `current`/`isActive()` and `aria-current` on desktop + mobile links; **changed desktop CTA to `href="/#projects"` with label "Explore"** (`git log -S"#projects"` attributes this to `30a5c1d`); added theme-color meta update to the toggle. Mobile panel still carried the extra "All projects" link, so the duplicate persisted there. |
| `2e283bb` "fix: polish portfolio animations and responsive styling" (HEAD) | Replaced SVG burger with the animated 3-span `.burger` + scoped `<style>`; added `data-nav-js`, `closeTimer`, `inert`, rAF-open, desktop `matchMedia` reset, `pageshow` bfcache reset; **removed the extra "All projects" mobile link** (`git log -S"All projects"` shows it added in `f732953`, removed in `2e283bb`). The mobile panel is now exactly `navLinks` + one "Browse all nine projects" button. |

So the "duplicate CTA" was resolved in two stages:
1. **30a5c1d** de-duplicated the *desktop* CTA by giving it a unique target and
   a distinct label ("Explore" → `/#projects`).
2. **2e283bb** de-duplicated the *mobile* panel by dropping the redundant
   "All projects" line, leaving the single bold CTA as the panel's primary
   action.

### 9.3 Residual duplication (informational, not a regression)

Today the mobile panel still contains two links to `/apps/`: the "Projects"
nav link (line 50, via `navLinks`) and the "Browse all nine projects" button
(line 53). They serve different visual roles (plain row vs. primary button) and
the button is the panel's call to action, mirroring the desktop CTA's prominence
— but their destinations are identical. Desktop no longer has this issue because
its CTA points to the distinct `/#projects` anchor.

---

## 10. Cross-file dependencies

### 10.1 `src/styles/global.css`

- **Design tokens**: `--nav-h: 3rem` (line 68), `--page: 80rem` (69),
  `--gutter` (70, 1224, 1238), `--ease` (71) size and animate every nav part.
- **Theme variables**: `:root` light defaults (lines ~54–72) and
  `:root[data-theme='dark']` overrides (74–103). `.site-nav`, `.nav-*`,
  `.mobile-nav`, and the burger inherit their colours from these — this is why
  the theme toggle needs no per-element restyling.
- **Navigation block** (473–603) — all structural CSS for the component.
- **Responsive switches** (1247–1256) — the 768px boundary shared with the JS
  `matchMedia` at `SiteNav:111`.
- **Global focus ring** (164–166) and its mobile-panel refinement (601–603);
  **active-state shadows** (530–532, 594–596); **reduced-motion** block
  (1303–1322) complementing the burger's local `prefers-reduced-motion` rule.
- **Reuse**: `.nav-logo` is also styled/used in the footer (`global.css:1190`);
  `.btn--primary`/`.btn--wide` used by the mobile CTA are defined at
  `global.css:269–276` and `311`.

### 10.2 `src/layouts/BaseLayout.astro`

- Imports `SiteNav` (line 3) and renders it (line 98).
- Provides the **theme state bootstrap** (64–92, `is:inline`) that the toggle
  reads from and cooperates with:
  - `<html lang="en" data-theme="dark">` (37) — SSR default.
  - `<meta name="theme-color" content="#101014" data-theme-color />` (45) —
    the exact element the toggle updates at `SiteNav:128–129`.
  - `?theme=` / `jb-theme` / system resolution (73–83), including the *same*
    meta update logic duplicated in the nav script.
  - Adds `.js` to `<html>` (66) with a 2500ms failsafe removal (85–91) for
    the reveal system — unrelated to nav behaviour but shares the `<html>`
    attribute surface.
- `<link rel="manifest">`, icons, etc. (57–62) are outside nav scope.
- The `<script>` at 103–124 drives `[data-reveal]`; no interaction with nav.
- The star-count script (126–224) is unrelated.

### 10.3 Pages / anchors

- `src/pages/index.astro:41` — `<SectionFrame id="projects">` is the target of
  the desktop CTA `/#projects`.
- `index.astro:30` — an independent "Explore all nine projects" hero button to
  `/apps/`; `index.astro:110` — an "All projects" secondary button; these are
  *page* CTAs, not the nav CTA, but share the same vocabulary.
- `src/components/SectionFrame.astro:10` — writes the `id` onto `<section>`.
  Its `.section-eyebrow` is `position: sticky; top: var(--nav-h)`
  (`SectionFrame.astro:~30`), so anchored sections account for the nav height.
- `src/pages/apps/[slug].astro:12–17` — `getStaticPaths()` generates
  `/apps/<slug>/`; these are the pages that make `isActive('/apps/')` return
  true via `startsWith`.

### 10.4 No other dependencies

`git grep` confirms:
- `data-site-nav` appears only at `SiteNav:9` (unused hook).
- `data-nav-toggle`, `data-mobile-nav`, `data-theme-toggle` appear only in this
  component (markup + script + the burger CSS selectors).
- `jb-theme` is shared by exactly two files: the nav toggle (write,
  `SiteNav:131`) and `BaseLayout` head script (read, line 74).

---

## 11. Bugs / defects / risks found (explicit)

Findings are ordered by severity. Each cites concrete file:line and evidence.

### BUG-1 — "About" link can never be active `[LOW — a11y / cosmetic]`
**Evidence:** `site.ts:20` defines `{ href: '/#about', label: 'About' }`;
`SiteNav.astro:5–6` only handles `'/'` and `'/apps/'`, falling through to
`false` for every other href, including `/#about`. Both the desktop (`:22`)
and mobile (`:50`) links therefore never emit `aria-current="page"`, and the
active-highlight CSS (`global.css:526, 590`) never fires for About.
**Impact:** screen-reader users get no "current section" signal for About, and
the nav looks inert when the About section is in view. Note the page itself has
no scroll-spy either, so this is a static limitation, not a scroll regression.
**Proposed fix:** either (a) drop `aria-current` styling for hash links and
document that only route-based links are "current" (current behaviour, but make
it explicit), or (b) add a small client-side scroll-spy that sets
`aria-current="location"` on the About link when `#about` is the active hash /
section, keeping the build-time logic for route links. Do **not** try to rely on
`current === '/#about'` — `Astro.url.pathname` never contains a hash.

### BUG-2 — `?theme=` overrides the toggle after a forced-theme visit `[MEDIUM — UX persistence]`
**Evidence:** `BaseLayout.astro:73–83` gives `?theme=` unconditional priority
over `localStorage['jb-theme']`; `SiteNav.astro:123–133` writes only to
`localStorage` and never touches `location.search` / history.
**Repro:** load `/?theme=light` → click toggle → `<html data-theme="dark">`,
`jb-theme='dark'`, URL still `?theme=light` → reload → head script reads
`forced='light'` and forces light, silently discarding the user's choice.
Shared/copied links with `?theme=` behave the same way.
**Proposed fix:** on toggle, also clear or overwrite the param — e.g.
`const u = new URL(location.href); u.searchParams.delete('theme');
history.replaceState(null, '', u);` (or set it to `next` if the param should
remain authoritative). Alternatively, treat the forced param as a one-shot by
removing it after the head script applies it.

### BUG-3 — `aria-expanded` / panel state can desync in a sub-frame race `[LOW — edge case]`
**Evidence:** `SiteNav.astro:101` schedules `panel.dataset.open='true'` in a
`requestAnimationFrame` with no cancellation; the close branch at `:103` sets
it to `'false'` synchronously. If a user opens and closes within the same frame
(≈16ms — possible with a double-click or scripted input), the queued rAF runs
*after* the close and re-sets `data-open='true'` while
`aria-expanded='false'` and `inert=true`. The panel stays visually open for
the remaining ~220ms until `hidden=true` (`:106`) fires.
**Proposed fix:** store the rAF id and `cancelAnimationFrame` it in the close
branch (mirroring `closeTimer` at `:93,97`), or guard the callback with
`if (toggle.getAttribute('aria-expanded') === 'true')`.

### BUG-4 — Theme toggle exposes no state to assistive tech `[LOW — a11y]`
**Evidence:** `SiteNav.astro:35` has a static `aria-label="Switch colour theme"`
and no `aria-pressed`; the script (`:123–133`) never updates the button's
accessible name or announces the change; the SVG is `aria-hidden` (`:36`).
**Impact:** screen-reader users cannot tell which theme is active or confirm the
switch happened (the only feedback is visual).
**Proposed fix:** set `aria-pressed={String(root.dataset.theme === 'dark')}`
in markup/hydration and update it in the click handler, or change the label to
"Switch to light theme" / "Switch to dark theme" based on `next`. An
`aria-live="polite"` status would also work.

### BUG-5 — Mobile panel has no focus trap (and no dialog semantics) `[INFO — by design, verify]`
**Evidence:** `SiteNav.astro:47` is a plain `<div>` with `hidden`/`inert`,
opened via `aria-expanded` + `aria-controls` (`:42, 94–108`); there is no
`role="dialog"`, `aria-modal`, focus move into the panel, or Tab trap.
**Assessment:** this is the correct **disclosure** pattern for a nav menu, not a
modal — `aria-expanded` is the right ARIA contract, and DOM order puts the
panel links immediately after the toggle, so Tab reaches them naturally. Escape
returns focus to the toggle (`:118`). No fix required unless the design intent
is a modal; if so, add `role="dialog" aria-modal="true"`, move focus to the
first link on open, and trap Tab.

### BUG-6 — No-JS mobile fallback permanently overlays page content `[LOW — no-JS UX]`
**Evidence:** `global.css:1247` positions `.mobile-nav` as `absolute; top:100%`
inside the sticky header; `:1250` forces it visible with
`display:block; opacity:1; transform:none` when `[data-nav-js]` is absent;
`:570` gives it a solid `background: var(--bg)`. With no JS the panel therefore
sits over the top of the document at all scroll positions and cannot be closed
(the hamburger is hidden at `:1249`).
**Impact:** no-JS mobile visitors lose roughly 4 rows (~250px) of viewport to a
permanent overlay. The nav is reachable (the stated goal in the CSS comment at
`:1248`), but content is obscured.
**Proposed fix:** in the no-JS branch use `position: static` (in-flow under the
header) instead of the absolute overlay, or implement a CSS-only `:target`
toggle; at minimum reduce the panel height / add a visible "close" anchor for
no-JS users.

### BUG-7 — `data-site-nav` is a dead hook `[INFO — cleanup]`
**Evidence:** `git grep data-site-nav` in `src/` returns only `SiteNav.astro:9`.
No JS or CSS reads it.
**Impact:** none at runtime; it can mislead future maintainers into thinking
there is a nav controller keyed on it.
**Proposed fix:** remove the attribute, or document its intended use.

### BUG-8 — Hard-coded accessible names / values that duplicate data `[INFO — maintenance]`
**Evidence:** `SiteNav:30` uses `site.github` for `href` but hard-codes
`aria-label="JuggyBob on GitHub"` instead of using `site.githubHandle`
(`site.ts:9`); `SiteNav:129` hard-codes `#101014` / `#f2f1ee`, values also
written in `BaseLayout.astro:45` and `:83`.
**Impact:** a future change to `site.githubHandle` or the palette would leave
the nav out of sync. Not a present functional defect.
**Proposed fix:** derive the label from `site.githubHandle` and move the
theme-color values into shared constants/tokens.

### Verified non-issues (evidence for "no bug" claims)
- **Active state for detail pages:** `'/apps/<slug>/'.startsWith('/apps/')` is
  true, so Projects is correctly active on all `getStaticPaths()` routes
  (`apps/[slug].astro:12–17`). No action.
- **Theme-color value mismatch:** dark `#101014` vs CSS dark `--bg: #121316`
  is intentional browser-chrome styling and matches `BaseLayout:83`. No action.
- **Reduced motion:** burger (`:83–85`) and global (`global.css:1303–1322`) rules
  both disable transitions; transforms still apply, so the X still forms.
  The close timer becomes 0ms (`:105–106`). No action.
- **Rapid re-open:** `clearTimeout(closeTimer)` at `:97` prevents a stale hide.
  No action beyond BUG-3's rAF edge case.
- **Security of external link:** `target="_blank"` is paired with
  `rel="noopener noreferrer"` at `:30`. No action.
- **Storage failures:** both `localStorage` writes/reads (`SiteNav:130–132`,
  `BaseLayout:72, 85`) are wrapped in `try/catch`. No action.
- **Initial ARIA consistency:** markup `aria-expanded="false"` (`:42`) matches
  `hidden` on the panel (`:47`). No action.
- **Build correctness:** working tree is clean (`git status --short` empty) and
  the on-disk component matches commit `2e283bb`.

---

## 12. Quick reference — selectors and hooks

| Selector / attribute | Defined at | Driven by |
|---|---|---|
| `.site-nav` / `[data-site-nav]` | SiteNav:9 · global.css:474 | static (dead hook) |
| `.nav-inner` | SiteNav:10 · global.css:484 | static |
| `.nav-logo` | SiteNav:11 · global.css:493 | `site.name` |
| `.nav-links` / `.nav-link` | SiteNav:19–26 · global.css:509–532 | `navLinks` + `isActive()` |
| `.nav-right` | SiteNav:29 · global.css:533 | static |
| `.nav-cell` (GitHub) | SiteNav:30 · global.css:538 | `site.github` |
| `[data-theme-toggle]` | SiteNav:35 · script :123 | `dataset.theme`, meta, `jb-theme` |
| `.nav-cta` | SiteNav:41 · global.css:552 | static `/#projects` |
| `[data-nav-toggle]` / `.nav-toggle` | SiteNav:42 · global.css:1255 · script :89 | `aria-expanded`, `aria-label` |
| `.burger` + spans | SiteNav:43 · style :58–85 | `[aria-expanded='true']` |
| `.mobile-nav` / `[data-mobile-nav]` / `#mobile-nav` | SiteNav:47 · global.css:564–603 | `hidden`, `inert`, `data-open` |
| `<html data-nav-js>` | script :92 · global.css:1249 | no-JS fallback switch |
| `<html data-theme>` | BaseLayout:37, 76–81 · script :127 | CSS theme swap |
| `meta[data-theme-color]` | BaseLayout:45, 82–83 · script :128–129 | browser chrome colour |
