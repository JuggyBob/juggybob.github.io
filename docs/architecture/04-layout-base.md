# 04 — `BaseLayout.astro` (global layout)

> Scope: `src/layouts/BaseLayout.astro` (226 lines), the single global Astro layout
> used by every page. This document was produced by reading the **entire** source
> file with line numbers, then tracing every imported asset and every cross-file
> contract. Source is truth; generated/committed docs and `dist/` are not.
>
> Every reference below is `file:line` against the current working tree.

---

## 1. Role and module graph (lines 1–6)

The frontmatter pulls in five things:

| Line | Import | Purpose in the layout |
|---|---|---|
| 2 | `../styles/global.css` | Site-wide tokens, resets, theme variables, `.js` reveal rules, `stars` styling, reduced-motion overrides. Imported here so **every** page gets it exactly once. |
| 3 | `SiteNav.astro` | Header rendered at line 98. Owns the theme-toggle button and the mobile nav. |
| 4 | `SiteFooter.astro` | Footer rendered at line 100. It imports `projects` and `SocialLinks.astro` itself, so project links are derived from the same data source as the rest of the site. |
| 5 | `ScrollRuler.astro` | Fixed right-hand scroll instrument rendered at line 101. Its visibility is driven by `data-ruler` on `html`, set by the head script here. |
| 6 | `{ site }` from `../data/site` | Supplies `name` (`JuggyBob`), `author` (`Ivan`), and `url` (`https://juggybob.github.io`) used in JSON-LD, OG tags and canonical/OG URL resolution. |

There are **no** UI-framework islands and no client-side router: all behaviour comes from
three plain scripts (one `is:inline` in the head, two bundled modules in the body) plus
the scripts owned by `SiteNav` and `ScrollRuler`.

---

## 2. Props interface, defaults and derived values (lines 8–33)

### 2.1 Props (lines 8–14)

```ts
interface Props {
  title: string;        // required
  description: string;  // required
  image?: string;       // optional, default `/img/og.png`
  canonical?: string;   // optional, default current pathname
  noindex?: boolean;    // optional, default false
}
```

| Prop | Required | Default (line) | Notes |
|---|---|---|---|
| `title` | yes | — | Used raw in `title`, `og:title`, `twitter:title`. Not templated with the site name; callers supply the full title (e.g. `JuggyBob — nine independent software projects` in the built home page). |
| `description` | yes | — | Used in `meta name="description"`, `og:description`, `twitter:description`, and inside JSON-LD. |
| `image` | no | `/img/og.png` (19) | Resolved against `site.url`, so an absolute path works; a bare relative path also resolves against the site origin. The file exists at `public/img/og.png` (verified). |
| `canonical` | no | `Astro.url.pathname === '/' ? '/' : Astro.url.pathname` (20) | Only the **pathname** is used — query strings and fragments are deliberately excluded. See the redundancy note in §15. |
| `noindex` | no | `false` (21) | When true, emits `meta name="robots" content="noindex"` (line 44). Does not modify sitemap output. |

Destructuring is at lines 16–22; `astro check` (the `build` script in `package.json`) enforces the
required props at build time.

### 2.2 Canonical URL (line 24)

```ts
const canonicalUrl = new URL(canonical, site.url).href;
```

* `site.url` is `https://juggybob.github.io` (`src/data/site.ts:16`), and `astro.config.mjs`
  also sets `site: `https://juggybob.github.io`` with **no** `base` and
  `trailingSlash: `ignore``, `build.format: `directory``.
* Because the second argument to `new URL` is host-only, a leading-slash `canonical`
  resolves to the origin root. Examples:
  * `/` → `https://juggybob.github.io/`
  * `/apps/` → `https://juggybob.github.io/apps/`
  * `/apps/ironpulse/` → `https://juggybob.github.io/apps/ironpulse/`
* A caller-supplied absolute URL is used verbatim (relative resolution is skipped), which is
  the intended escape hatch for cross-domain canonicals.
* Verified built output: `dist/index.html` has `link rel="canonical" href="https://juggybob.github.io/"`
  and the same value in `og:url`.

### 2.3 OG image (line 25)

```ts
const ogImage = new URL(image, site.url).href;
```

Default → `https://juggybob.github.io/img/og.png`, which is what the built home page emits
for both `og:image` and `twitter:image`. No width/height/alt metadata is emitted (see §15).

### 2.4 JSON-LD (lines 26–33, rendered at line 93)

```ts
const jsonLd = JSON.stringify({
  `@context`: `https://schema.org`,
  `@type`: `WebSite`,
  name: site.name,            // `JuggyBob`
  alternateName: site.author, // `Ivan`
  url: site.url,              // `https://juggybob.github.io` (no trailing slash)
  description,                // page-specific description
});
```

* One **site-level** `WebSite` object on every page, not a per-page `WebPage` or
  `SoftwareApplication`. `url` always points at the origin root; only `description` varies
  per page. That is a deliberate simple approach, not an error.
* Actual emitted markup (from `dist/index.html`):
  `<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite","name":"JuggyBob","alternateName":"Ivan","url":"https://juggybob.github.io","description":"…"}</script>`
* `set:html` is required so the JSON string is injected as raw text rather than escaped
  text nodes. See the escaping risk in §15.

---

## 3. Head markup (lines 36–95)

The document root is `html lang="en" data-theme="dark"` (line 37). The hard-coded
`data-theme="dark"` is the no-JS default; the inline script below overwrites it before
first paint when JS is available.

| Line | Tag | Why it exists |
|---|---|---|
| 39 | `meta charset="utf-8"` | Correct decoding of the many non-ASCII characters in project copy (en-dashes, curly quotes, accents). |
| 40 | `meta name="viewport" content="width=device-width, initial-scale=1"` | Mobile layout baseline; without it the responsive CSS in `global.css` would be ignored on phones. |
| 41 | `title``{title}``/title` | Required prop; primary search/Accessibility label. |
| 42 | `meta name="description" content={description}` | Search snippet and fallback social description. |
| 43 | `link rel="canonical" href={canonicalUrl}` | Dedupes pathname-only variants created by `trailingSlash: `ignore``. |
| 44 | `{noindex && `meta name="robots" content="noindex"`}` | Opt-out for selected pages; no `nofollow`, no `X-Robots-Tag`. |
| 45 | `meta name="theme-color" content="#101014" data-theme-color` | Browser-chrome tint. The `data-theme-color` attribute is the **selector hook** used by both this layout and `SiteNav` to find and update the value at runtime. Default is the dark value; the inline script corrects it for light/system. |
| 47 | `og:type = website` | Social cards identify the site as a website (not an article). |
| 48 | `og:site_name = site.name` | Groups cards under `JuggyBob`. |
| 49–50 | `og:title`, `og:description` | Mirror the page's title/description for social scrapers. |
| 51 | `og:url = canonicalUrl` | Keeps social link attribution pointed at the canonical URL. |
| 52 | `og:image = ogImage` | Absolute image URL, required by crawlers. |
| 53 | `twitter:card = summary_large_image` | Requests the large-image card format. |
| 54–56 | `twitter:title`, `twitter:description`, `twitter:image` | Twitter/X reads these (it does not reliably fall back to OG tags). |
| 58 | `link rel="icon" href="/favicon.ico" sizes="any"` | Legacy/fallback favicon for browsers that request `/favicon.ico` automatically. `sizes="any"` tells the browser it may scale it. File exists in `public/`. |
| 59 | `link rel="icon" href="/favicon.svg" type="image/svg+xml"` | Crisp vector favicon for modern browsers; also referenced by `site.webmanifest`. |
| 60 | `link rel="apple-touch-icon" href="/apple-touch-icon.png"` | iOS home-screen icon (PNG because iOS does not accept SVG for this). File exists. |
| 61 | `link rel="manifest" href="/site.webmanifest"` | PWA metadata: name, `start_url: "/"`, `display: minimal-ui`, `theme_color: "#101014"`, and 192/512 PNG icons. File exists. |
| 62 | `link rel="sitemap" href="/sitemap-index.xml"` | Discovery hint. `@astrojs/sitemap` (configured in `astro.config.mjs`) generates `sitemap-index.xml` + `sitemap-0.xml`; both are present in `dist/`. `public/robots.txt` also declares the same sitemap URL. |
| 93 | `script type="application/ld+json" is:inline set:html={jsonLd}` | Raw structured data, see §2.4. |
| 94 | `slot name="head" /` | Named slot letting individual pages inject extra head tags (per-page OG overrides, etc.) without duplicating the layout. Pages are not required to use it. |

---

## 4. Inline head script (lines 64–92) — synchronous, `is:inline`

This is the only script that runs **during HTML parsing**, before the body is painted.
It is wrapped in an IIFE and split into four guarded phases.

### 4.1 `.js` class (line 66)
`document.documentElement.classList.add('js')` is deliberately unconditional and **outside**
all `try/catch` blocks. It is the gate for the reveal CSS:
`.js [data-reveal] { opacity: 0; transform: translateY(22px); filter: blur(6px); … }`
(`global.css:1205-1210`). Because it is set synchronously in the head, there is no flash of
fully visible content followed by hiding — a no-JS visitor never gets the class and therefore
sees all content immediately.

### 4.2 Ruler mode gating (lines 67–71)
```js
const fineRuler = matchMedia(`(pointer: fine) and (hover: hover) and (min-width: 1400px)`).matches;
const reducedRuler = matchMedia(`(prefers-reduced-motion: reduce)`).matches;
document.documentElement.dataset.ruler = !fineRuler ? `off` : reducedRuler ? `static` : `on`;
```

Three-state result written to `html data-ruler`:

| Value | Condition | Effect (from `ScrollRuler.astro`) |
|---|---|---|
| `off` | Pointer not fine/hover, or viewport < 1400px | `:global(html[data-ruler=`off`]) .ruler { display: none; }`; native scrollbar remains. |
| `static` | Fine pointer **and** reduced-motion | Ruler remains visible, but tick animations, digit transitions and section letters are disabled by the `@media (prefers-reduced-motion: reduce)` block; native scrollbar also remains. |
| `on` | Fine pointer, no reduced-motion, ≥ 1400px | Full animated ruler; `html[data-ruler=`on`]` hides the native scrollbar (`scrollbar-width: none` + `::-webkit-scrollbar`). |

The exact same media query string is used by `ScrollRuler.astro`'s module (which also listens
for `change` events and recomputes). The head write is an **early hint** to prevent a
first-paint flash of the ruler/scrollbar; the component module is authoritative afterwards.
The `try/catch` swallows environments without `matchMedia`; in that case the attribute is
absent until the module runs.

### 4.3 Theme resolution (lines 72–84)
Precedence, highest first:

1. **Forced query parameter** — `new URLSearchParams(location.search).get(`theme`)` (73). Only the
   exact strings `light` / `dark` are honoured (77–78). This is a one-shot override: it is
   **not** written back to `localStorage`.
2. **Stored preference** — `localStorage.getItem(`jb-theme`)` (74), again only `light` / `dark`
   accepted (79–80). This is the key written by `SiteNav.astro:131` when the toggle is clicked.
3. **System preference** — `matchMedia(`(prefers-color-scheme: light)`).matches ? `light` : `dark``
   (75), i.e. anything other than an explicit light preference falls back to dark.

The winner is written to `document.documentElement.dataset.theme` (76–81), overriding the
static `data-theme="dark"` at line 37. Then the theme-color meta is found via the
`data-theme-color` hook (82) and updated to `#101014` for dark or `#f2f1ee` for light (83) —
the latter matches `:root { --bg: #f2f1ee; }` at `global.css:47`.

Everything in this phase is inside a `try/catch` (72–84). If `localStorage` access throws
(e.g. strict privacy settings), the whole block aborts before `dataset.theme` is assigned, so
the page stays in the hard-coded dark theme. See §15 (B6).

### 4.4 Reveal failsafe (lines 85–90)
```js
setTimeout(() => {
  if (document.documentElement.dataset.revealReady !== '1') {
    document.documentElement.classList.remove('js');
  }
}, 2500);
```

The reveal logic lives in a **deferred module** (§6). If that module fails to load or execute
within 2.5 s, removing `.js` makes `.js [data-reveal]` stop matching, so all reveal targets
snap to their natural visible state instead of staying invisible forever. If the module did
run, it sets `revealReady = '1'` first thing (line 104) and the timer is a no-op.
The timer is registered by the inline script but fires on the event loop, so it does not block parsing.

---

## 5. Body skeleton (lines 96–101)

```html
<body>
  <a class="sr-only" href="#main">Skip to content</a>  <!-- 97 -->
  <SiteNav />                                          <!-- 98 -->
  <main id="main"><slot /></main>                      <!-- 99 -->
  <SiteFooter />                                       <!-- 100 -->
  <ScrollRuler />                                      <!-- 101 -->
```

* The skip link targets `#main`, which exists at line 99. It is first in DOM order, so it is
  the first tab stop. `.sr-only` (`global.css:168-178`) clips it to 1×1 px — but there is **no**
  `:focus` rule that reveals it; see §15 (B2).
* `<SiteNav />` renders the header, including the theme toggle (`data-theme-toggle`),
  GitHub link, mobile menu (`data-nav-toggle` / `data-mobile-nav`) and its own module script
  that sets `data-nav-js = '1'`. `global.css:1249-1250` uses that attribute as a no-JS
  fallback for the mobile menu.
* The default slot is the only page-specific content region. Pages pass their body markup
  here; they may additionally fill the named `head` slot (line 94).
* `SiteFooter /` is outside `main` so it is not part of the primary landmark; it derives
  project links from `projects` in `src/data/projects.ts`.
* `ScrollRuler /` is last so it paints above page content with `z-index: 40` and is
  controlled by the `data-ruler` state described in §4.2.

---

## 6. Reveal module (lines 103–124)

A processed Astro `script`, so it is emitted as `type="module"`, TypeScript is stripped,
and it executes **after** the HTML is parsed (deferred module semantics). The DOM is therefore
complete when it queries.

1. **Line 104** — `document.documentElement.dataset.revealReady = '1'` disarms the 2.5 s failsafe
   immediately, before doing any work.
2. **Line 105** — collects every `[data-reveal]` element into `NodeListOf``HTMLElement`.
   The CSS only hides them while `.js` is on `html` (`global.css:1205`), which the head
   script guarantees.
3. **Lines 106–116** — feature-detect `IntersectionObserver`. The observer:
   * callback ignores non-intersecting entries (110);
   * on intersection sets `data-reveal="in"` (111) — this is the exact attribute value the
     CSS transitions on (`global.css:1211-1215`: `opacity: 1; transform: none; filter: blur(0)`);
   * immediately `observer.unobserve(entry.target)` (112), making reveal one-shot.
   * options (115): `rootMargin: `0px 0px -6% 0px`` shrinks the bottom of the viewport by 6%,
     so an element must be slightly inside the viewport to trigger; `threshold: 0.04`
     requires 4% visibility.
4. **Lines 117–120** — assigns a stagger via inline style:
   `transitionDelay = ```${Math.min(index % 6, 5) * 45}ms````. Document-order indices 0–5 map to
   0/45/90/135/180/225 ms and then repeat, giving a six-item rolling stagger regardless of
   how many revealables exist. The delay is applied to **all** transitions declared at
   `global.css:1209` (opacity, transform, filter, background-color).
5. **Lines 121–123** — fallback for browsers without `IntersectionObserver`: set
   `data-reveal="in"` on every element immediately (content visible, no animation).

**Reduced motion** is handled entirely in CSS, not JS: `global.css:1303-1310` sets
`.js [data-reveal] { opacity: 1; transform: none; filter: none; }` inside
`@media (prefers-reduced-motion: reduce)`, and the global `* { transition-duration: 0.01ms !important; }`
rule suppresses the stagger. The module still runs and sets `data-reveal='in'`, which is harmless.

**Failsafe interaction**: the 2.5 s timer from §4.4 and this module are complementary — one
removes the gating class if the module never arrives, the other marks itself ready at the
earliest possible moment. A slow module that arrives *after* 2.5 s simply reveals content that
is already visible; it cannot re-hide it because `.js` is gone.

---

## 7. Star refresh module (lines 126–224)

### 7.1 Constants and cache (lines 126–142)

| Symbol | Line | Value / meaning |
|---|---|---|
| `TTL` | 129 | `6 * 60 * 60 * 1000` = 6 h. A successful cached count is fresh for 6 hours. |
| `RETRY` | 130 | `15 * 60 * 1000` = 15 min. A failed/unavailable cached entry is retried after 15 min. |
| `KEY` | 131 | `jb:stars:v1` — the single `localStorage` key holding the whole star cache. |
| `cache` | 132–135 | Parsed with `JSON.parse(localStorage.getItem(KEY) || `{}`)` inside `try/catch`; corrupt/denied storage yields `{}`. |
| `save()` | 136–140 | Serialises the whole cache back to `localStorage`, also in `try/catch`. |
| `cooldown` | 141 | `Number(cache.__cooldownUntil) || 0` — a **shared**, persisted timestamp (ms epoch) during which all live refresh is suppressed. |
| `firstVisit` | 142 | `Object.keys(cache).length === 0` — see the defect in §15 (B1/B12). |

Per-repo cache entries are written at line 191 as
`{ count: data.stargazers_count, at: Date.now(), ok: true }`; the `__cooldownUntil` key is
stored alongside them in the same object and is deliberately not a repo entry.

### 7.2 `paint(repo, count)` (lines 144–151)

* Formats exactly like the build-time component: `count >= 1000 ? (count / 1000).toFixed(1) + `k` : String(count)`
  (`StarCount.astro:12`). E.g. `1234 → `1.2k``.
* For every `[data-stars="${repo}"] .stars__value` (the selector is built from the repo string,
  e.g. `JuggyBob/IronPulse`):
  * writes `textContent`;
  * sets `aria-busy="false"`;
  * updates the closest `.stars` element's `aria-label` to `1 GitHub star` for exactly 1,
    otherwise `${count} GitHub stars` — matching `StarCount.astro:19-20`.
* The `aria-live="polite"` on `.stars__value` (`StarCount.astro:26`) means the text change
  is announced politely by screen readers.

### 7.3 `settleUnavailable(repo)` (lines 153–159)

* Only touches elements whose current text is exactly `–` (U+2013, after `.trim()`). This is
  the sentinel emitted by `StarCount.astro:12` when `project.stars === null`.
* Sets `aria-busy="false"` and `aria-label = `GitHub stars, count unavailable``.
* Elements that already show a **real build-time snapshot** are left untouched — the comment
  at line 194 captures the invariant: *"Keep the build snapshot or unavailable state; never
  invent a zero."*

### 7.4 `load(repo)` (lines 161–199) — full branch map

1. **Cache hit (162–166)**: `hit && Date.now() - hit.at < (hit.ok ? TTL : RETRY)` → repaint from
   cache and return without a network call. Successful entries use the long TTL; entries
   created by a failed attempt would use the short retry window (in practice failures are not
   cached with `ok:false` today, so the `RETRY` branch is effectively dead code).
2. **Shared cooldown (167)**: `Date.now() < cooldown` → `settleUnavailable(repo)`, return.
3. **Abort setup (169–170)**: `new AbortController()` plus `setTimeout(() => controller.abort(), 6000)` —
   a 6 s hard timeout per request.
4. **Fetch (172–177)**:
   ```js
   fetch(`https://api.github.com/repos/${repo}`, {
     headers: { Accept: `application/vnd.github+json` },
     credentials: `omit`,          // never send cookies to api.github.com
     cache: `default`,             // allow HTTP cache semantics
     signal: controller.signal,    // 6 s abort
   })
   ```
5. **Rate limit / forbidden (178–186)**: for status **403 or 429**:
   * `reset = Number(response.headers.get(`x-ratelimit-reset`)) * 1000` (GitHub sends epoch
     **seconds** → converted to ms);
   * `after = Number(response.headers.get(`retry-after`)) * 1000` (RFC `Retry-After` is
     seconds → ms);
   * `cooldown = Math.max(Date.now() + 60_000, reset || 0, after || 0)` — always at least a
     60 s penalty, extended to the server-provided reset/retry time if present. Missing or
     malformed headers become `0` via `Number(null) === 0` and `NaN || 0 === 0`.
   * Persists `cache.__cooldownUntil = cooldown`, calls `save()`, then
     `settleUnavailable(repo)` and returns.
6. **Other non-OK (187)**: `settleUnavailable(repo)`, return (no cache write, so a later visit
   can try again).
7. **Success (188–192)**: `response.json()`; require `Number.isInteger(data.stargazers_count)`;
   otherwise `settleUnavailable`. On valid data, `paint()`, then cache
   `{ count, at: Date.now(), ok: true }` and `save()`.
8. **Catch (193–195)**: any network error, JSON parse error, or `AbortError` →
   `settleUnavailable(repo)`; never fabricate a zero.
9. **Finally (196–198)**: `clearTimeout(timeout)` so the 6 s abort does not fire after a
   completed request. Note this also clears the timer on the 403/429 and non-OK early returns
   because they return from inside `try`, which still runs `finally`.

### 7.5 `repos` collection (lines 201–205)

```js
const repos = [...new Set(
  [...document.querySelectorAll(`[data-stars]`)]
    .map(el => el.dataset.stars)
    .filter(value => Boolean(value))
)];
```

Deduplicates repos because a project can appear in multiple places on one page (e.g. project
grid + footer/related lists), preventing duplicate API calls. Values come from
`StarCount.astro:19`, which strips `https://github.com/` from `project.repo`.

### 7.6 `run()` (lines 206–218)

1. **First-visit guard (209)**:
   `if (firstVisit && !document.querySelector(`.stars__value[aria-busy="true"]`')) return;`
   Intended meaning: *"on the first visit, the build-time snapshot is authoritative; only
   refresh for returning visitors or when a snapshot could not be built."* The predicate
   detects a failed snapshot by looking for any `.stars__value` still marked `aria-busy="true"``
   (which `StarCount.astro:26` emits only when `count === null`). **This guard is defective —
   see §15 (B1).**
2. **Cooldown guard (210–213)**: if the shared cooldown is active, settle every repo and stop.
3. **Two-worker serial queue (214–217)**:
   ```js
   let cursor = 0;
   await Promise.all(Array.from({ length: 2 }, async () => {
     while (cursor < repos.length) await load(repos[cursor++]);
   }));
   ```
   `repos[cursor++]` is evaluated synchronously before `await load(...)` suspends, so the two
   workers claim at most two repos concurrently and then pull the next available index. This
   caps concurrency at 2 requests — a deliberate courtesy toward GitHub's unauthenticated
   rate limit. With an empty `repos` list the `while` loops never run and `Promise.all`
   resolves immediately.
4. **Scheduling (219–223)**: uses `requestIdleCallback(run, { timeout: 2000 })` when available
   so star fetching never competes with initial render; otherwise `setTimeout(run, 0)`. The 2 s
   idle timeout only bounds *when* `run` starts; it does not abort the 6 s per-request fetches.

### 7.7 Why there is no token in the client

The build-time snapshot in `src/data/latest-stars.ts` runs **only during `astro build`**: it
reads `process.env.GITHUB_TOKEN`, sends `Authorization: Bearer …`, uses
`AbortSignal.timeout(5000)`, and stores `{ count, repo }` with `count: null` on any failure.
`projects.ts` maps that into `project.stars` (near the end of the file:
`project.stars = latestStars[project.slug]?.count ?? null`), and `StarCount.astro` renders it.
Because the site is static, shipping the token to the browser would expose it publicly and
would also create a credentialed cross-origin request from every visitor. The browser script
therefore uses the **unauthenticated public REST API only**, with `credentials: `omit``, a
6 h cache, a 15 min retry window, a shared 403/429 cooldown and a concurrency cap of 2.
This is the documented rationale in the header comment of `latest-stars.ts` and in the
comment at `BaseLayout.astro:126-128`.

---

## 8. Astro script scoping and execution timing

Astro 5 (project uses `astro: ^5.6.1`) processes `script` tags that have **no attributes
other than `src`**:

* **Processed** (lines 103 and 126, plus the scripts in `SiteNav.astro` and `ScrollRuler.astro`):
  * TypeScript is supported (hence `querySelectorAll``HTMLElement``, type predicates and
    `as number` casts are valid here but **not** in the head script);
  * the code is emitted as `type="module"`, bundled, deduplicated if a component is used
    multiple times, and automatically inlined when small enough;
  * in Astro 5 processed scripts are rendered **where they are declared** (no automatic hoisting
    to `head`);
  * modules are deferred: they run after the document has been parsed, in document order.
    Effective order in the final page: `SiteNav` script → `ScrollRuler` script → reveal
    (line 103) → star refresh (line 126). All operate on a fully built DOM.
* **Unprocessed / `is:inline`**:
  * the head script (line 64) has `is:inline`, so it is emitted byte-for-byte and runs
    **synchronously during parse**, before the body exists. It must therefore only touch
    `document.documentElement` and `head` elements — which it does.
  * the JSON-LD script (line 93) has `is:inline`, `type="application/ld+json"` and
    `set:html`; it is data, not executable JavaScript.

Verification note: the checked-out `dist/` directory is **stale** relative to the source — it
contains the head inline script and the rendered `data-reveal` / `data-stars` markup but no
`IntersectionObserver`, `jb:stars` or `requestIdleCallback` code, and `dist/_astro/` has only
CSS and fonts. `dist/` is git-ignored; it must be regenerated with `npm run build` before it
can be used as deployment truth. This is an artifact observation, not a source-code defect.

---

## 9. Cross-file interaction map

| Partner file | Contract with `BaseLayout.astro` |
|---|---|
| `src/components/ScrollRuler.astro` | Layout sets `html data-ruler` early (line 70) using the same media query the component uses in its module. Component CSS keys off `html[data-ruler=`off`]` (hide), `html[data-ruler=`on`]` (hide native scrollbar); component JS recomputes on `matchMedia` `change` events and builds section letters from `[data-ruler-label]` elements in page content. |
| `src/components/SiteNav.astro` | Reads/writes the same `jb-theme` localStorage key and updates the same `meta[data-theme-color]` hook (lines 123–132) as the head script (74/82–83). Sets `data-nav-js = '1'`, which `global.css:1249-1250` uses for the no-JS mobile-menu fallback. |
| `src/components/StarCount.astro` | Emits `data-stars="${owner/repo}"`, `.stars__value`, `aria-live="polite"`, `aria-busy`, and the `aria-label` strings that the refresh module's `paint()`/`settleUnavailable()` depend on. Uses the exact `–` sentinel and `x.xk` formatting the module checks/produces. |
| `src/data/projects.ts` | Supplies `project.stars` (from `latestStars`) and `project.repo`; `SiteFooter` and `StarCount` consume it. The snapshot is the value the client script is refreshing. |
| `src/data/latest-stars.ts` | Build-time-only, token-bearing GitHub fetch; produces the snapshot (or `null`) that decides whether `aria-busy="true"` appears in the HTML — which in turn drives the first-visit guard at line 209. |
| `src/data/site.ts` | Provides `site.url`, `site.name`, `site.author` used in canonical/OG/JSON-LD. |
| `src/styles/global.css` | `:root` light tokens (line 45–47), `:root[data-theme='dark']` (74–90), `.js [data-reveal]` (1205–1210), `.js [data-reveal='in']` (1211–1215), `.sr-only` (168–178), `.stars` (333–357), `html:not([data-nav-js])` fallback (1249–1250), reduced-motion overrides (1303–1320). |
| `astro.config.mjs` | `site` must stay in sync with `site.url`; `trailingSlash: `ignore`` and `build.format: `directory`` explain why canonical uses `pathname`; `sitemap()` generates the file linked at line 62; `compressHTML: true` explains the minified `dist/index.html`. |
| `public/` | `favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, `site.webmanifest`, `icon-192.png`, `icon-512.png`, `robots.txt`, `.nojekyll` — all referenced directly by lines 58–62 or by the manifest. All verified present. |

---

## 10. Bugs / defects / risks found (explicit)

Each finding is stated with concrete `file:line` evidence, severity, impact and a proposed fix.
Findings are ordered by severity.

### B1 — HIGH — The "returning visitor" star refresh is unreachable in the normal case
**Evidence:** `BaseLayout.astro:142` (`Object.keys(cache).length === 0`), `:206-209`, `:161-166`,
`StarCount.astro:26`, `latest-stars.ts`.

**Trace:** On a first visit with a successful build snapshot, every `.stars__value` has
`aria-busy="false"`, so `document.querySelector(`.stars__value[aria-busy="true"]`)` is `null`
and the guard at line 209 returns immediately. Crucially, **nothing is written** to the
`jb:stars:v1` cache on that path. On the next visit `localStorage` is still `{}`, so
`firstVisit` is again `true` and the same early return fires — forever. The only way the
cache ever gets populated is when at least one build snapshot failed (`aria-busy="true"`),
which makes the guard fall through. Therefore in the common case live star counts **never**
refresh, even though the comment at lines 207–208 promises returning visitors do refresh.

**Fix:** Persist an explicit "visited" marker and derive `firstVisit` from it, writing the
marker on the first load regardless of the early return, e.g.:
```js
const seen = localStorage.getItem('jb:stars:seen') === '1';
// ... at end of script, even when run() returns early:
try { localStorage.setItem(`jb:stars:seen`, `1`); } catch {}
```
Alternatively seed the cache with the build snapshot values on first visit so that the
second visit has a non-empty cache (but then the marker approach is still needed to avoid
treating seeded data as "first visit"). Note also that `__cooldownUntil` currently counts as
a cache key (see B12), so the marker must be independent of the cache object.

### B2 — MEDIUM — The skip link is never visually revealed on keyboard focus
**Evidence:** `BaseLayout.astro:97` (`a class="sr-only" href="#main"`),
`global.css:168-178` (`.sr-only` clips to 1×1 px), and the absence of any
`.sr-only:focus` / `.skip-link:focus-visible` rule anywhere in the stylesheet (verified by
searching all of `global.css`). The only global focus rule, `global.css:164-167`, adds an
outline to a 1×1 clipped box, which is effectively invisible.

**Impact:** Sighted keyboard users cannot see where focus has gone; the link works (it is a
real anchor, first in tab order, targeting an existing `#main`), but it violates the expected
skip-link behaviour and WCAG 2.4.7 (Focus Visible).

**Fix:** Add a dedicated class, e.g. `.skip-link:focus-visible { position: static; width: auto; height: auto; margin: 0; clip: auto; overflow: visible; padding: .5rem 1rem; background: var(--bg-raised); z-index: 100; }`, and use it in place of/in addition to `.sr-only` at line 97.

### B3 — LOW/MEDIUM — Dark `theme-color` does not match the dark page background
**Evidence:** `BaseLayout.astro:45` and `:83` set `#101014` for dark; `global.css:76`
defines `:root[data-theme=`dark`] { --bg: #121316; }`; `public/site.webmanifest` and
`site.webmanifest`'s `background_color`/`theme_color` are also `#101014`.
The light value `#f2f1ee` **does** match `global.css:47`.

**Impact:** Browser chrome (mobile status bar, tab strip) is tinted a slightly different dark
shade from the page. Purely cosmetic, but it is an internal inconsistency between three
places that all claim to describe "the dark theme colour".

**Fix:** Pick one canonical dark colour and use it in all three locations, or introduce a
shared constant/token and inject it into the meta via `Astro.props`/data rather than three
hard-coded literals.

### B4 — LOW — JSON-LD uses raw `set:html` without escaping `<`
**Evidence:** `BaseLayout.astro:26-33` and `:93`. `JSON.stringify` escapes quotes and
backslashes but **not** `<`, `>` or `&`. If a page's `description` ever contains the
literal sequence `</script>`, the injected raw text would close the `application/ld+json`
element early and the remainder would be parsed as markup.

**Impact:** Not exploitable with the current static, source-authored descriptions, but it is a
latent hardening/injection issue if descriptions ever come from a CMS or user input.

**Fix:** `JSON.stringify(obj).replace(/</g, '\u003c')` before `set:html`, or use
Astro's escaping/HTML-safe JSON helper.

### B5 — LOW — Theme-colour update logic is duplicated in two files
**Evidence:** `BaseLayout.astro:82-83` vs `SiteNav.astro:128-130`; the `jb-theme` key is
written at `SiteNav.astro:131` and read at `BaseLayout.astro:74`.

**Impact:** Any future theme (or a change to the dark/light chrome colour) must be edited in
both places. They are already inconsistent with `global.css` (B3). A single helper would
prevent drift.

**Fix:** Extract `applyTheme(theme)` that sets both `dataset.theme` and the meta content,
and share the colour map from one data module.

### B6 — LOW — No-JS / storage-blocked visitors are locked to the dark theme
**Evidence:** `BaseLayout.astro:37` hard-codes `data-theme="dark"`; the theme block at
`:72-84` is in a `try/catch` that aborts entirely if `localStorage` throws, leaving the
static value in place.

**Impact:** Visitors with JavaScript disabled, or with `localStorage` access denied, never
get the light theme even if their system prefers light (the `prefers-color-scheme` check at
line 75 never runs in that failure mode).

**Fix:** Add a CSS `@media (prefers-color-scheme: light)` block that defines the light tokens
for `:root:not([data-theme])` or use an inline `style` fallback, so the no-JS default
follows system preference.

### B7 — LOW — Redundant canonical default conditional
**Evidence:** `BaseLayout.astro:20`: `canonical = Astro.url.pathname === '/' ? '/' : Astro.url.pathname`.
Both branches are identical; the ternary is a no-op.

**Impact:** None functionally; misleading code that suggests special handling of the root
path.

**Fix:** `canonical = Astro.url.pathname`. If an intent existed (e.g. stripping a trailing
slash), implement it explicitly.

### B8 — LOW — `noindex` pages are not excluded from the generated sitemap
**Evidence:** `BaseLayout.astro:44` emits only the meta tag; `astro.config.mjs` configures
`@astrojs/sitemap` with no filter, and `dist/sitemap-0.xml` is generated for all pages.

**Impact:** A page explicitly marked `noindex` can still be listed in the sitemap, sending
mixed signals to crawlers.

**Fix:** Configure `@astrojs/sitemap` with a filter that excludes pages setting `noindex`
(e.g. via `astro:page` frontmatter or a route convention), or drop the `noindex` prop if
it is never used.

### B9 — LOW — Reveal `transitionDelay` persists after the reveal completes
**Evidence:** `BaseLayout.astro:117-119` writes an inline `transitionDelay` (0–225 ms) on
each revealable; `global.css:1209` includes `background-color 150ms ease` in the same
transition list.

**Impact:** After an element has revealed, any later `background-color` transition on that
same element (e.g. hover/focus styling) will also be delayed by up to 225 ms, because the
inline style is never cleared.

**Fix:** Clear the delay in the observer callback when setting `data-reveal='in'`
(`entry.target.style.transitionDelay = ````)` after the reveal transition has had time to run,
or move the stagger to a CSS custom property scoped to the reveal transition only.

### B10 — LOW — Shared rate-limit cooldown freezes all star counts site-wide
**Evidence:** `BaseLayout.astro:167`, `:178-185`, `:210-212`. A single 403/429 writes a
global `__cooldownUntil` (at least 60 s, potentially until `x-ratelimit-reset`, i.e. up to
an hour), and every subsequent visit calls `settleUnavailable` for **all** repos instead of
refreshing any of them.

**Impact:** One rate-limited request can suppress live counts across every page for the full
cooldown window. This is a deliberate trade-off to protect the unauthenticated API, so it is
classified as a risk/design note rather than a defect — but callers should know the blast
radius is global, not per-repo.

**Fix (if desired):** Keep the shared cooldown but still use fresh cache entries for repos
that have them, i.e. check the per-repo cache hit before the cooldown guard in `load()` —
which it already does — and in `run()` avoid the blanket `repos.forEach(settleUnavailable)`
when a repo has a valid cached count.

### B11 — LOW — `__cooldownUntil` is counted as a cache key by `firstVisit`
**Evidence:** `BaseLayout.astro:141-142`. `Object.keys(cache).length === 0` treats the
bookkeeping key `__cooldownUntil` as if it were star data.

**Impact:** A visitor who was rate-limited on their first visit will appear as a "returning
visitor" on the next visit (because the cooldown key exists), changing the branch taken at
line 209. Once B1 is fixed with a dedicated marker this becomes harmless, but until then it
adds another unpredictable path.

**Fix:** Count only repo entries, e.g.
`Object.keys(cache).filter(k => k !== '__cooldownUntil').length === 0`, or store the cooldown
under a separate localStorage key.

### B12 — INFO — Generated `dist/` is stale relative to source
**Evidence:** `dist/index.html` contains the head inline script and `data-reveal` /
`data-stars` markup but no `IntersectionObserver`, `transitionDelay`, `jb:stars` or
`requestIdleCallback`; `dist/_astro/` has no JS files. `git status --short` is clean and
`git log -- dist/index.html` is empty, so `dist/` is git-ignored local output.

**Impact:** Anyone deploying the checked-out `dist/` without rebuilding would ship the old
behaviour (no reveal module, no live star refresh). Not a source-code bug.

**Fix:** Always run `npm run build` (which runs `astro check && astro build`) before
deploying; do not treat `dist/` as authoritative documentation.

### B13 — INFO — Social metadata completeness
**Evidence:** `BaseLayout.astro:47-56` emits `og:type`, `og:site_name`, `og:title`,
`og:description`, `og:url`, `og:image`, `twitter:card/title/description/image`, but no
`og:image:width`, `og:image:height`, `og:image:alt`, `og:locale`, or `twitter:site`.

**Impact:** Minor — some crawlers render cards more reliably with image dimensions/alt text.
Not a functional defect.

**Fix:** Add the optional tags if richer previews are desired.

**No further bugs found.** The remaining mechanisms — canonical/OG URL resolution against
`site.url`, the `noindex` tag, the favicon family, the named `head` slot, the reveal
failsafe/observer pair, the 6 s abort + `finally` cleanup, the 403/429 metric math, the
two-worker queue, the requestIdleCallback fallback, the `aria-busy`/singular-plural
`aria-label` handling, and the deliberate absence of a client-side token — were all checked
line by line against the source and behave as described above.
