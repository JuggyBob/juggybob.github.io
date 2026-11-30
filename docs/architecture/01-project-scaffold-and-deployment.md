# 01 — Project scaffold and deployment configuration

**Scope.** Root-level scaffold, Astro configuration, package scripts/dependencies, TypeScript checking, the GitHub Actions deployment workflow, GitHub Pages behaviour, and the static-public metadata under `public/`.

**Method.** Read-only archaeology at working-tree commit `33ec6fe` (`2026-11-30`). Every claim below is anchored to a numbered source line obtained with numbered reads (`Get-Content`/`Select-String`). Build-output claims were checked against the checked-out `dist/` directory (a previously generated artifact) and the generated sitemap. No source, config, workflow, or package file was modified; the only file written by this subagent is this report.

**Code-over-docs rule.** Where `README.md` or an inline comment disagrees with the code, the code (and the observed `dist/` artifact) is reported as the truth and the discrepancy is recorded in `11`.

---

## 1. Executive summary

- The repository is a **static Astro 5 portfolio** (no UI framework, no server, no adapter) for `Ivan / JuggyBob`, published as a GitHub **user/organization root site** at `https://juggybob.github.io` (`astro.config.mjs:5`, `README.md:5`, `README.md:24`).
- Twelve HTML documents are produced: `index.html`, `apps/index.html`, nine `apps/<slug>/index.html` pages, and `404.html` (verified in `dist/`; also enumerated by the workflow at `.github/workflows/deploy.yml:59-63`).
- The single deploy path is ` .github/workflows/deploy.yml ` (107 lines). It runs on push to `main`, manual dispatch, and a daily `04:17 UTC` schedule (`deploy.yml:3-10`).
- The build command is exactly `astro check && astro build` (`package.json:10`): a **fail-fast type-check followed by a static production build**. The runner performs the same command locally and in CI (`README.md:45`, `deploy.yml:42-43`).
- Two build-time network integrations (GitHub release versions and a GitHub star snapshot) are best-effort and token-aware; one runtime browser script refreshes star counts from the public REST API. This is the only deliberate third-party runtime request.
- The only remaining defects are low/medium-severity robustness and documentation issues (three copies of the site URL, a 404 canonical to a nonexistent path, ~382 KB of dead duplicate screenshots, brittle CI verification, stale action majors, and a misleading comment). No build-blocking bug was found.

---

## 2. Project identity and repository layout

### 2.1 Package identity (`package.json:1-6`)

| Line | Field | Value / meaning |
| --- | --- | --- |
| `package.json:2` | `name` | `juggybob-website` |
| `package.json:3` | `type` | `module` — all `.js`/`astro.config.mjs` files are ES modules |
| `package.json:4` | `version` | `1.0.0` |
| `package.json:5` | `private` | `true` — never publish to npm |
| `package.json:6` | `description` | `Portfolio and product site for JuggyBob's independent software projects.` |

### 2.2 Root-level files that govern the scaffold

| File | Role | Key lines |
| --- | --- | --- |
| `astro.config.mjs` | Astro build configuration (13 lines) | `1-13` |
| `package.json` | npm scripts and direct dependencies (22 lines) | `7-21` |
| `package-lock.json` | npm lockfile v3, 459 package records | `4`, `7-17` |
| `tsconfig.json` | TypeScript configuration (9 lines) | `1-9` |
| `README.md` | Human contract / documented guarantees (71 lines) | `1-71` |
| ` .gitignore ` | Excludes generated output and local env | `1-25` |
| ` .github/workflows/deploy.yml ` | Only CI/deploy pipeline (107 lines) | `1-107` |
| `public/.nojekyll` | Empty (0 bytes), tracked, copied to `dist/.nojekyll` | `—` |
| `public/robots.txt` | Crawler directives + sitemap pointer | `1-4` |
| `public/site.webmanifest` | PWA install metadata and icons | `1-29` |

No `CNAME`, `netlify.toml`, `vercel.json`, `Dockerfile`, `Makefile`, `turbo.json`, `biome.json`, `eslint.config.*`, `prettier.config.*`, `astro.config.ts`, ` .npmrc `, ` .node-version `, or ` .nvmrc ` exists at the root (verified by directory listing and `git ls-files`). There is exactly one workflow file.

### 2.3 Generated/ignored directories

` .gitignore ` excludes `dist/` (`line 2`), ` .astro/ ` (`line 3`), `node_modules/` (`line 4`), OS/editor files (`5-16`), and ` .env`/` .env.production `/` .env.*.local ` (`19-21`). Both `dist/` and ` .astro/ ` exist locally but are untracked (`git status --short` is clean), so they are build artifacts, not source. The `docs/architecture/` directory existed but was **empty** before this report; all companion-document names in `12` are expected names, not existing files.

---

## 3. How Astro is configured (`astro.config.mjs:1-13`)

The file is a 13-line ESM config (`line 1` imports `defineConfig`, `line 2` imports the sitemap integration, `line 4` exports `defineConfig({...})`).

| Setting | Line | Effective value | Observed effect / evidence |
| --- | --- | --- | --- |
| `site` | `5` | `https://juggybob.github.io` | Supplies the absolute base for canonical/OG URLs (`src/layouts/BaseLayout.astro:24-25`) and for sitemap URLs. |
| `trailingSlash` | `6` | `ignore` | Routes are generated as directory pages and links are written with a trailing slash; no redirect/normalisation layer is added. |
| `build.format` | `8` | `directory` | Each route becomes `<route>/index.html`; verified: `dist/apps/ironpulse/index.html`, `dist/apps/index.html`, etc. |
| `build.inlineStylesheets` | `9` | `auto` | Astro inlines only small stylesheets. Here the single compiled stylesheet is ~31 KB, so it stays external: `dist/_astro/_slug_.CKL0MQdn.css` (31,155 bytes), linked as `<link rel="stylesheet" href="/_astro/_slug_.CKL0MQdn.css">` in `dist/index.html`. |
| `integrations` | `11` | `[sitemap()]` | Generates `dist/sitemap-index.xml` (189 B) and `dist/sitemap-0.xml` (1,035 B). |
| `compressHTML` | `12` | `true` | The emitted `dist/*.html` are single-line/minified; the source `BaseLayout.astro` is formatted. |

Additional configuration facts (important by omission):

- **No `output` key** — Astro 5 defaults to `static`, which is why `README.md:28` ("static output") is accurate without an explicit setting. There is no adapter and no SSR runtime.
- **No `base` key** — the site is deliberately built for a domain root, matching `README.md:24`. Every internal URL in the code is root-absolute (`src/data/site.ts:17-21`, `src/layouts/BaseLayout.astro:58-62`, `src/data/projects.ts` image paths). A subpath deployment would require `base` plus an audit of all absolute links.
- **No `srcDir`, `publicDir`, `outDir` overrides** — defaults apply: `src/`, `public/`, `dist/` (the workflow hard-codes `dist` at `deploy.yml:54` and `94`).
- **No markdown, vite, or image-service overrides** — all defaults are in use.
- The config is ` .mjs ` (not ` .ts `) even though TypeScript is used in `src/`; this is consistent with `"type": "module"` at `package.json:3`.

### 3.1 Sitemap output (concrete evidence)

`dist/sitemap-index.xml` contains one child: a `<sitemap><loc>https://juggybob.github.io/sitemap-0.xml</loc></sitemap>` entry inside a `sitemapindex`.

`dist/sitemap-0.xml` contains **11 URLs**: `/`, `/apps/`, and the nine `/apps/<slug>/` pages. `/404/` is **not** included, which matches the `noindex` flag at `src/pages/404.astro:9` and `README.md:22`.

---

## 4. npm scripts and dependency roles

### 4.1 Exact scripts (`package.json:7-13`)

| Line | Script | Command | Purpose |
| --- | --- | --- | --- |
| `8` | `dev` | `astro dev` | Dev server, default `http://localhost:4321` (`README.md:44`). No type-check; build-time data modules still execute at server start. |
| `9` | `start` | `astro dev` | Alias for PaaS-style `npm start`; still the **dev** server, not a production server. |
| `10` | `build` | `astro check && astro build` | Fail-fast pipeline: type-check, then static build into `dist/`. |
| `11` | `preview` | `astro preview` | Serves the existing `dist/` locally (`README.md:46`). |
| `12` | `astro` | `astro` | Pass-through for arbitrary CLI arguments (e.g. `npm run astro -- sync`). |

### 4.2 What `npm run build` actually does

1. `astro check` (`package.json:10`, first half) runs `@astrojs/check` + TypeScript diagnostics over `*.astro` and `*.ts` files included by `tsconfig.json:3`, using the generated ` .astro/types.d.ts `. Any diagnostic returns non-zero and **`&&` prevents the build from running**.
2. `astro build` then produces static output. Astro 5 does **not** type-check during `astro build`, so the explicit check is the only type gate. The workflow comment at `deploy.yml:40-41` states this split explicitly.
3. During the build, Astro evaluates the front matter of every page and every imported data module — including the two top-level-`await` GitHub fetch modules (`10.1`). It writes `dist/`, copies `public/` verbatim, hashes CSS/font assets into `dist/_astro/`, compresses HTML, and emits sitemap files via the integration.

### 4.3 Direct dependency roles (`package.json:14-21`)

| Package | Declaration line | Role |
| --- | --- | --- |
| `astro` | `15` (`dependencies`, `^5.6.1`) | Framework, dev server, `astro check`/`astro build` CLI, static renderer. |
| `@astrojs/check` | `18` (`devDependencies`, `^0.9.12`) | Powers `astro check` (Astro-aware diagnostics via the language server). |
| `@astrojs/sitemap` | `19` (`devDependencies`, `^3.4.1`) | Build-time integration registered at `astro.config.mjs:11`; creates the sitemap index. |
| `typescript` | `20` (`devDependencies`, `^5.8.3`) | Compiler/type engine consumed by `@astrojs/check`; no JS emit is performed. |

### 4.4 Lockfile (high level only)

- `package-lock.json:4`: `"lockfileVersion": 3`; root package block `7-17` mirrors `package.json` exactly (same four direct dependencies and ranges), so `npm ci` at `deploy.yml:38` is consistent with the manifest.
- 459 package records total; resolved direct versions: **Astro 5.18.2** (`2160-2161`), **@astrojs/sitemap 3.7.4** (`156-157`), **@astrojs/check 0.9.12** (`33-34`), **TypeScript 5.9.3** (`5153`). Transitive Vite is **6.4.5** (`5501`); the language server is **2.17.3**.
- Declared engine floor for the resolved Astro is Node `18.20.8 || ^20.3.0 || >=22.0.0`, npm `>=9.6.5` (`package-lock.json:2233-2237`). A transitive `@astrojs/astro2tsx` requires `^20.19.0 || >=22.12.0` (`package-lock.json:29-31`).
- No `engines`, `packageManager`, or Node-version file is declared by the project itself (`package.json:1-22`, root listing).

---

## 5. TypeScript configuration and type-check behaviour (`tsconfig.json:1-9`)

| Line | Setting | Meaning |
| --- | --- | --- |
| `2` | `extends: "astro/tsconfigs/strict"` | Inherits Astro's strict baseline (strict mode, bundler resolution, JSX settings for `.astro`, DOM/Astro ambient types). |
| `3` | `include: [".astro/types.d.ts", "**/*.ts", "**/*.astro"]` | Generated Astro shims plus all TS and Astro sources. Note `**/*.ts` also covers `src/data/*.ts` and any root TS file. |
| `4` | `exclude: ["dist", "node_modules"]` | Prevents checking generated output and dependencies. |
| `6` | `strictNullChecks: true` | Already true via the strict preset; explicit redundancy, harmless. |
| `7` | `allowJs: true` | Allows JS in the program; no `checkJs`, so JS is not diagnosed. |

Behavioural consequences:

- Type-checking happens **only** through `astro check` (`package.json:10`). `astro dev` and `astro build` do not type-check by themselves; a developer running only `npm run dev` can see type errors solely in the editor.
- ` .astro/types.d.ts ` is generated by Astro (`astro sync`/dev/build) and is referenced at `tsconfig.json:3`; a fresh clone should let `astro check` run its own sync rather than expecting the file to be committed (it is ignored via ` .gitignore:3`).
- Because `src/data/latest-releases.ts:31` and `src/data/latest-stars.ts:17` read `process.env.GITHUB_TOKEN`, the check relies on Node ambient types being present transitively; the successful committed build (`dist/` exists with 12 HTML files and 9 cards) is empirical evidence the check passes in this environment.
- No separate lint/format/test runner is configured; there is no lint or test step in CI.

---

## 6. GitHub Actions workflow walkthrough (` .github/workflows/deploy.yml `)

### 6.1 Triggers (`lines 3-10`)

| Trigger | Lines | Detail |
| --- | --- | --- |
| `push` to `main` | `4-5` | Primary publishing path on every main-branch commit. |
| `workflow_dispatch` | `6` | Manual rebuild/redeploy. |
| `schedule` | `7-10` | `cron: '17 4 * * *'` — daily at 04:17 UTC. Comment at `8-9` states the purpose: refresh release versions when GitHub releases change even without a repo push. GitHub only runs schedules on the default branch, which is `main` here. |

### 6.2 Permissions and concurrency (`lines 12-20`)

- `contents: read`, `pages: write`, `id-token: write` (`13-15`) — the standard Pages deployment triad; the token is exchanged by `actions/deploy-pages`.
- `concurrency: group: pages`, `cancel-in-progress: false` (`18-20`) — deployments are serialised and a running deployment is never cancelled; comment at `17` explains this. This prevents overlapping deployments from racing on the Pages environment.

### 6.3 `build` job (`lines 23-94`)

- Name `Build`, runner `ubuntu-latest`, `timeout-minutes: 15` (`24-26`).
- **Checkout** — `actions/checkout@v4` (`28-29`).
- **Node setup** — `actions/setup-node@v4`, `node-version: 20`, `cache: npm` (`31-35`). The cache key is derived from `package-lock.json`, so dependency downloads are cached between runs.
- **Install** — `npm ci` (`37-38`): clean, lockfile-exact install; requires the lockfile committed (it is, `line 4` lock v3).
- **Type-check + build** — `npm run build` (`42-43`) with `GITHUB_TOKEN: ${{ github.token }}` (`44-47`). Comment at `45-46` is accurate: the token lifts the anonymous REST rate limit for build-time GitHub lookups and is never written into the site. (Verified: `latest-releases.ts:31,37` and `latest-stars.ts:17,23` read it only on the build machine; the emitted HTML contains no token.)
- **Verify the generated site** (`51-86`), a bash block beginning with `set -euo pipefail` (`53`):
  - `55-58`: fail with `::error::` if `dist/` missing.
  - `59-68`: require 12 concrete pages — `index.html`, `apps/index.html`, nine project `index.html` files (`ironpulse`, `calcsuite`, `discount-hunter`, `codescope`, `pixelforge`, `androidforge`, `decouple-anything`, `repro-anything`, `polymath`), and `404.html`.
  - `69-72`: require at least one `*.woff2` anywhere in `dist` (self-hosted fonts).
  - `73-76`: require at least one `icon.png` or `icon.svg` under `dist/img`.
  - `78-83`: count `class="app-card ` occurrences in `dist/index.html` and require exactly 9 (comment `77`). The checked-out artifact contains exactly 9 such matches.
  - `84-86`: informational logs (first 20 files up to depth 2, plus `du -sh dist`).
- **Configure Pages** — `actions/configure-pages@v5` (`88-89`). Its outputs (`base_url` etc.) are intentionally not consumed; the site is a root site.
- **Upload** — `actions/upload-pages-artifact@v3` with `path: ./dist` (`91-94`). With v3's `action.yml`, the tar step excludes only ` .git ` and ` .github `, so the tracked `dist/.nojekyll` **is** included in the artifact. (See `11.9` for the upgrade caveat.)
- No test, lint, or post-deploy smoke-check job exists; the verification step is the only gate after the build.

### 6.4 `deploy` job (`lines 96-107`)

- `needs: build` (`98`), `ubuntu-latest` (`99`), `timeout-minutes: 15` (`100`).
- `environment: name: github-pages` with `url: ${{ steps.deployment.outputs.page_url }}` (`101-103`) — the Pages URL appears on the deployment record.
- Single step: `actions/deploy-pages@v4` with `id: deployment` (`105-107`), whose `page_url` output feeds the environment URL.

### 6.5 Annotations, deprecations, and version currency

- Workflow annotations use the current `::error::` command form (`56`, `65`, `70`, `74`, `80`). There is **no** deprecated `::set-output`/`save-state` usage and no use of the removed `set-output` command.
- ` ::group:: ` is not used in this workflow (it appears only inside the third-party v3 action's archive step).
- All five action references are major-version tags (`checkout@v4:29`, `setup-node@v4:32`, `configure-pages@v5:89`, `upload-pages-artifact@v3:92`, `deploy-pages@v4:107`). No SHA pinning is used (supply-chain hardening opportunity).
- **Currency check (2026-11-30, GitHub Releases API):** latest majors are `checkout v7.0.1`, `setup-node v7.1.0`, `configure-pages v6.0.0`, `upload-pages-artifact v5.0.0`, `deploy-pages v5.0.1`. The workflow is therefore several majors behind. The older majors still exist and no functional failure is evidenced here, but this is maintenance debt (`11.9`).

---

## 7. GitHub Pages specifics

### 7.1 ` .nojekyll `

- `public/.nojekyll` is a tracked, **zero-byte** file (verified in `git ls-files` and directory listing).
- Astro copies `public/` verbatim into `dist/`; the local `dist/.nojekyll` exists (0 bytes). Because the workflow uploads `./dist` (`deploy.yml:94`), the marker is deployed.
- With Pages source set to **GitHub Actions** (`README.md:67`), Jekyll is not run, so ` .nojekyll ` is belt-and-braces; it still protects against a future switch back to the legacy Jekyll path (which `README.md:67` says previously failed on Astro source files).

### 7.2 Canonical site URL and root-domain assumption

- The canonical origin appears in **three** places: `astro.config.mjs:5` (Astro `site`), `src/data/site.ts:14` (`site.url` used for canonical/OG/JSON-LD), and `public/robots.txt:4` (absolute sitemap URL). All three currently agree on `https://juggybob.github.io`.
- `README.md:5` and `README.md:24` describe the live root domain and the `JuggyBob/juggybob.github.io` repository. There is no `CNAME` in `public/`, so no custom domain is configured in-repo.
- All internal hrefs are root-absolute (`src/data/site.ts:18-20`, `BaseLayout.astro:58-62`, project image paths in `src/data/projects.ts`). This is correct for a user/organization root site; it would break under a project subpath without adding Astro `base` and rewriting those URLs (`11.8`).

### 7.3 404 handling

- `src/pages/404.astro` is a real Astro route (`lines 6-10` pass `title`, `description` and `noindex`). It renders every project as a link (`16-29`) and a "Back to the homepage" link (`31`).
- Build output: `dist/404.html` (46,576 bytes). GitHub Pages serves this file for unknown paths on a root site, so refreshing an arbitrary URL shows the catalogue.
- `noindex` produces `<meta name="robots" content="noindex">` (`BaseLayout.astro:44`; verified in `dist/404.html`), and `@astrojs/sitemap` omits the 404 (`3.1`), so the error page cannot pollute search results.
- **Defect:** the canonical on that page is `https://juggybob.github.io/404/` although no `dist/404/` page exists — see `11.2`.

### 7.4 Directory format / refresh behaviour

- `build.format: 'directory'` (`astro.config.mjs:8`) plus root-absolute links ending in `/` means GitHub Pages' static directory-index resolution serves `/apps/foo/` from `/apps/foo/index.html` without any rewrite rule. `README.md:34` ("Refreshing an individual route works on GitHub Pages") is correct and is corroborated by the actual file layout in `dist/apps/`.

---

## 8. README guarantees mapped to code

| Claim (README line) | Code / artifact evidence | Verdict |
| --- | --- | --- |
| Live site `https://juggybob.github.io/` (`5`) | `astro.config.mjs:5`, `site.ts:14`, sitemap URLs | Consistent |
| Nine projects with screenshots, source links, issue trackers (`3`) | `src/data/projects.ts` nine slugs; `dist/index.html` has 9 `app-card` matches; workflow asserts 9 (`deploy.yml:78-83`) | Consistent (content detail is another document's scope) |
| Route table including 404 (`9-22`) | `src/pages/index.astro`, `apps/index.astro`, `apps/[slug].astro:12-14`, `404.astro`; all 12 HTML files present in `dist/` | Consistent |
| Generated into `dist/`, hosted at domain root (`24`) | `astro.config.mjs` has no `outDir`/`base`; `deploy.yml:54,94` uses `dist` | Consistent |
| Astro 5 + TypeScript, static, no UI framework (`28`) | Astro 5.18.2 in lock; `tsconfig.json`; no adapter/framework integration; `output` defaults to static | Consistent |
| Plain CSS, custom properties, paper/ink themes (`29`) | `src/styles/global.css`, theme tokens (implementation detail of styling doc) | Consistent at scaffold level |
| Self-hosted Archivo + JetBrains Mono; no analytics/cookies/trackers (`30`) | Four hashed `woff2` files in `dist/_astro/`; no analytics script in `dist/index.html`; only `localStorage` keys `jb-theme` and `jb:stars:v1` (`BaseLayout.astro:74`, `131`) | Consistent |
| Star counters refresh from public GitHub API with caching/cooldown (`30`) | `BaseLayout.astro:126-224` (TTL `129`, retry `130`, 403/429 cooldown `178-186`, two-worker queue `215-217`) | Consistent |
| Versions from GitHub releases at build time, fallback, 5-second timeout (`32`) | `latest-releases.ts:23`, `33-40`, `42-47`, `68-72` | Consistent |
| Every project page is `dist/apps/<slug>/index.html`; refresh works (`34`) | Verified file layout; `directory` format at `astro.config.mjs:8` | Consistent |
| All descriptions/facts live in `src/data/projects.ts` (`38`) | Pages/components import from that module (e.g. `index.astro:8-9`, `[slug].astro:10`) | Consistent as a scaffold claim |
| `npm run build` = type-check + production build (`45`) | `package.json:10` | Consistent |
| `?theme=light`/`dark` preview (`49`) | `BaseLayout.astro:73-81` | Consistent |
| Verified ZIP backup at `A:\Projects\Archive\Backups\JuggyBobWebsite\` (`63`) | No in-repo path; local Windows absolute path cannot be verified from source | **Unverifiable from repo** (`11.7`) |
| Only publishing path; push/manual/schedule; `npm ci`, build, verify, upload, deploy; Pages source must stay Actions (`67`) | All matches `deploy.yml:3-10,38,43,51-94,105-107`; only one workflow file exists | Consistent ("only path" true within this repo) |
| Accuracy/anti-fabrication claims (`71`) | Content-domain; build-time fallbacks return `null`/declared versions rather than invented numbers (`latest-stars.ts:27,34`, `latest-releases.ts:42-47`) | Consistent in mechanism |

---

## 9. robots.txt, webmanifest, icons, and metadata

### 9.1 `public/robots.txt` (4 lines)

- `1-2`: `User-agent: *` / `Allow: /` — everything is crawlable.
- `4`: `Sitemap: https://juggybob.github.io/sitemap-index.xml` — matches the generated file name exactly (`dist/sitemap-index.xml`). The URL is absolute, so it is correct at the root domain only.

### 9.2 `public/site.webmanifest` (29 lines)

- `2-4`: name/short_name `JuggyBob`, description `Nine independent software projects by Ivan, published as JuggyBob.`
- `5`: `start_url: "/"`; `6`: `display: minimal-ui`; `7-8`: `background_color` and `theme_color` both `#101014` (the dark ink token).
- `9-27`: three icons — `/favicon.svg` (`any`, `image/svg+xml`), `/icon-192.png` (192×192), `/icon-512.png` (512×512); all three files exist in `public/` and were copied to `dist/` (verified).
- Optional manifest fields absent: `id`, `scope`, `lang`, `orientation`. Not defects, but a PWA-aware auditor may note them.

### 9.3 Icon set and head metadata (`src/layouts/BaseLayout.astro:36-62`)

- `58` `/favicon.ico` (`sizes="any"`), `59` `/favicon.svg`, `60` `/apple-touch-icon.png`, `61` `/site.webmanifest`, `62` `/sitemap-index.xml` — every referenced file exists in the deployed artifact.
- `19` default OG image `/img/og.png`, resolved to an absolute URL at `25`; project pages override it with `project.hero.src` (`[slug].astro:24`).
- `39-42` charset, viewport, title, description; `43` canonical; `44` conditional `noindex`; `45` `theme-color` with a `data-theme-color` hook updated at runtime (`82-83`).
- `47-52` Open Graph, `53-56` Twitter cards, `26-33` + `93` JSON-LD `WebSite` (name, alternateName `Ivan`, url, description).
- All of these are emitted into each of the 12 static HTML files; `dist/index.html` and `dist/404.html` were inspected directly.

---

## 10. Build-time vs runtime boundary

### 10.1 Build-time (executed on the runner / dev server, never shipped as code)

| Operation | Source | Failure behaviour |
| --- | --- | --- |
| Release version lookup for 9 repos, parallel via top-level `await` | `latest-releases.ts:30-82`; 5 s timeout at `23`, token at `31,37` | Warn and keep `projects.ts` version (`42-47`, `68-72`) |
| Star snapshot for 9 repos | `latest-stars.ts:16-42`; 5 s timeout at `25`, token at `17,23` | `count: null` → UI shows `-`/unavailable (`27`, `33-35`, `StarCount.astro:9-10`) |
| Static route generation | `[slug].astro:12-14` `getStaticPaths` over `projects` | Build fails normally if data is broken |
| Sitemap, CSS/font hashing, HTML compression, `public/` copy | `astro.config.mjs:8-12` | Build fails on real errors |
| Type diagnostics | `package.json:10` → `astro check` | Non-zero exit stops `astro build` |

The token is read only inside the two data modules on the build machine (`latest-releases.ts:11-12` comment, `deploy.yml:45-47`), and no token string appears in `dist/` HTML.

### 10.2 Runtime (shipped to the browser as inline scripts)

- **Theme/ruler pre-paint** — `BaseLayout.astro:64-92` (`is:inline`): `js` class, `data-ruler` based on pointer/motion media queries, `?theme=` override → `localStorage jb-theme` → system preference (`73-81`), plus a 2.5 s failsafe that removes `js` if the reveal module did not load (`85-90`).
- **Scroll reveals** — `BaseLayout.astro:103-124`: bundled module (inlined into the HTML by the build; three `<script type="module">` blocks are present in `dist/index.html`), `IntersectionObserver` with reduced-motion fallback.
- **Star refresh** — `BaseLayout.astro:126-224`: 6 h TTL (`129`), 15 min retry for failed entries (`130`), 6 s abort (`170`), 403/429 cooldown via `x-ratelimit-reset`/`retry-after` (`178-186`), two concurrency workers (`215-217`), idle scheduling (`219-223`). No cookies; state lives in `localStorage jb:stars:v1` (`131`). The fetched URL is `https://api.github.com/repos/` followed by the repo name (`172`).
- No analytics, ads, trackers, or third-party fonts are loaded; only `api.github.com/repos/...` is contacted at runtime (`172`).

### 10.3 Why this architecture fits

GitHub Pages serves static files only. Pushing dynamic data into the browser would require a backend; instead, **versions and initial star counts are frozen at build time** and the daily schedule (`deploy.yml:7-10`) periodically rebuilds them. The token never crosses the static boundary. Runtime JS is limited to progressive enhancement; if it fails, the static snapshot remains (`BaseLayout.astro:85-90`, `194`). This explains README `28-34` and the fail-soft design of both data fetchers.

---

## 11. Bugs / defects / risks found (explicit)

No build-blocking bug was found: the checked-out artifact has all 12 pages, 9 cards, hashed fonts and a valid sitemap, and the lockfile matches the manifest. The following concrete issues were identified by file:line.

### 11.1 Site URL duplicated in three places — Medium

- **Where:** `astro.config.mjs:5`, `src/data/site.ts:14`, `public/robots.txt:4`.
- **Condition:** any future domain change (or a fork deployed under a different origin). Updating one location changes canonical/OG/JSON-LD, or sitemap URLs, or the robots sitemap pointer, but not the others.
- **Evidence:** the three values happen to agree today; there is no shared constant or CI assertion tying them together.
- **Fix:** introduce one shared origin (e.g. a small `site-config.mjs` imported by both `astro.config.mjs` and `site.ts`), and generate `robots.txt` via an Astro endpoint so it reads the same value; alternatively add a CI check that the three strings match.

### 11.2 404 canonical points to a nonexistent route — Low

- **Where:** `src/layouts/BaseLayout.astro:20,24` (default canonical from `Astro.url.pathname`) combined with `src/pages/404.astro:6-10` (no `canonical` prop).
- **Condition:** any crawler/share tool reading the 404 page's canonical; it resolves to `https://juggybob.github.io/404/` while only `dist/404.html` exists (no `dist/404/` directory).
- **Evidence:** `dist/404.html` contains `<link rel="canonical" href="https://juggybob.github.io/404/">`; verified file listing has no `404/` directory.
- **Mitigation already present:** `noindex` at `404.astro:9` and exclusion from the sitemap.
- **Fix:** pass `canonical="/"` (or another real URL) to `BaseLayout` in `404.astro`, or make `BaseLayout` omit the canonical when `noindex` is true.

### 11.3 Unused duplicate screenshot directory shipped to production — Low

- **Where:** `public/img/discount-hunter/` (7 files, ~381.8 KB), while `src/data/projects.ts:191-203` references `/img/discounthunter/...` and the portrait heuristic at `projects.ts:538` explicitly matches `/img/(ironpulse|calcsuite|discounthunter)/`.
- **Condition:** every build copies both directories into `dist/img/`; verified `dist/img/discount-hunter` and `dist/img/discounthunter` both exist. No source file references `/img/discount-hunter` (repository-wide search returned zero hits).
- **Impact:** ~382 KB of dead weight per deployment and ambiguity about the canonical asset path.
- **Fix:** delete `public/img/discount-hunter/` (or rename the referenced files to that directory and update `projects.ts` + the `isPortraitShot` regex), then rebuild.

### 11.4 Brittle post-build verification — Low

- **Where:** `deploy.yml:53` (`set -euo pipefail`), `78-83` (`grep -o 'class="app-card '` piped to `wc -l`), `73-76` (single-icon check).
- **Condition (a):** if the rendered markup changes so zero cards match, `grep` exits 1; with `pipefail` the step aborts at line 78 and the custom `::error::` message at line 80 is never printed, obscuring diagnosis.
- **Condition (b):** the icon check passes when *any one* `icon.png`/`icon.svg` exists under `dist/img`, not when all nine project icons do.
- **Condition (c):** git history shows commit `f732953` removed the previous "release versions on homepage" assertion, so a day when all nine GitHub lookups fail (and all fallbacks are used) is now deployed silently — the daily schedule's stated purpose (`deploy.yml:8-9`) has no verification.
- **Fix:** use `grep -c ... || true` before comparing counts, check one expected icon per slug, and emit a warning (or fail if configured) when zero versions came from GitHub.

### 11.5 Contradictory comment about browser network requests — Low (documentation defect)

- **Where:** `src/data/latest-releases.ts:4` says the site "makes no third-party requests in the browser"; `src/layouts/BaseLayout.astro:172` does `fetch` against `api.github.com/repos/<repo>` at runtime, correctly disclosed by `README.md:30`.
- **Condition:** a maintainer trusting the module comment may assume a fully offline runtime and misreason about CSP/rate limits.
- **Fix:** reword to "no third-party requests at build time except GitHub's API; the browser refreshes star counts separately" (line 8 of the same file already says the latter, making line 4 wrong).

### 11.6 Node runtime not pinned despite transitive engine floors — Low

- **Where:** `deploy.yml:34` (`node-version: 20`, major only); `package-lock.json:29-31` requires `^20.19.0 || >=22.12.0` for a transitive package; `package.json` has no `engines` and no ` .nvmrc ` exists.
- **Condition:** `setup-node@v4` resolves the newest 20.x today (so the current workflow is fine), but a cached/older 20.x manifest or a local contributor on Node 20.0-20.18 produces engine warnings or outright failures with a clean install.
- **Fix:** pin `node-version: '20.19.x'` (or a specific patch) and add matching `engines`/` .nvmrc ` with `node-version-file`.

### 11.7 Unverifiable README backup claim — Informational

- **Where:** `README.md:63` cites `A:\Projects\Archive\Backups\JuggyBobWebsite\` and a manifest file.
- **Condition:** this is a machine-local Windows path outside the repository; neither CI nor a fresh clone can verify it, and it is meaningless to GitHub-hosted readers.
- **Fix:** move the manifest into the repo (e.g. `docs/architecture/`) with a relative link, or remove the claim from a public README.

### 11.8 Root-absolute URLs constrain hosting to a domain root — Low (design risk)

- **Where:** `astro.config.mjs` has no `base`; `BaseLayout.astro:58-62`, `site.ts:17-21`, `public/site.webmanifest:5,11,17,23` and project image paths use `/`-prefixed URLs; `robots.txt:4` is absolute.
- **Condition:** deploying under any subpath (e.g. a project Pages site or a preview proxy path) silently breaks icons, manifest icons, fonts/CSS references, and internal navigation.
- **Fix:** keep the documented root-site constraint (`README.md:24`), or add Astro `base` and convert all internal URLs to use `import.meta.env.BASE_URL`.

### 11.9 Stale action majors with a hidden-file trap on upgrade — Low

- **Where:** `deploy.yml:29,32,89,92,107` (`@v4@v4@v5@v3@v4`) versus current majors `v7/v7/v6/v5/v5` (GitHub Releases API checked 2026-11-30).
- **Condition (a):** normal maintenance debt; older majors are still functional tags, so no current outage is implied.
- **Condition (b):** upgrading `upload-pages-artifact@v3` → `v4`/`v5` changes hidden-file handling: v3's `action.yml` tar excludes only ` .git `/` .github `, while v4+ adds an exclude for dotfiles; v5 exposes `include-hidden-files` defaulting to `false`. A naive bump would drop the tracked `public/.nojekyll` from the artifact unless `include-hidden-files: true` is set (verified by fetching the `action.yml` files of tags v3, v4 and v5).
- **Fix:** upgrade all five actions to pinned SHAs of current majors and explicitly set `include-hidden-files: true` on the Pages upload step (or consciously accept dropping ` .nojekyll `, which is redundant under Actions deployment but useful as a guard).

### 11.10 Evidence that no bugs were hidden in the core path

To avoid false positives, these were explicitly checked and found **correct**: lockfile/manifest agreement (`package-lock.json:7-17` vs `package.json:14-21`); 12 generated HTML pages matching the verification list; 9 `app-card` matches in `dist/index.html`; sitemap index/child files present with absolute URLs and no 404 entry; hashed fonts and all icon files present; no token string in emitted HTML; no deprecated workflow output commands; correct single-direction `needs: build` dependency; `404.html` actually generated; clean `git status` (no uncommitted source changes by this subagent).

---

## 12. Cross-references to companion architecture documents

This report is document **01** in the `docs/architecture/` series. The companion files were not present at the time of writing; the names below are the expected ones to cross-check against when they are produced:

- `docs/architecture/02-data-projects.md` — `src/data/projects.ts`, `repositories.ts`, release/star fetch modules, single source of truth (touches `10.1` here).
- `docs/architecture/03-pages-and-routing.md` — `src/pages/*`, `getStaticPaths`, directory-format routes, 404 (touches `3` and `7.3` here).
- `docs/architecture/04-layout-and-components.md` — `BaseLayout.astro` and component inventory (touches `9.3` and `10.2` here).
- `docs/architecture/05-styling-and-theming.md` — `global.css`, design tokens, light/dark themes, fonts (touches `4.3` and `9.3` here).
- `docs/architecture/06-runtime-scripts-and-network.md` — inline theme script, reveal script, star-refresh cache/cooldown (touches `10.2` and `11.5` here).
- `docs/architecture/07-assets-and-seo.md` — `public/img/*`, icons, manifest, robots, canonical/OG/JSON-LD, duplicate screenshot directory (touches `9` and `11.3` here).
- `docs/architecture/08-content-accuracy-and-claims.md` — `README.md:69-71` guarantees, per-project facts and link verification (touches `8` here).

---

## 13. Appendix — reproduction checklist

Commands used (read-only; run from the repository root):

1. Numbered reads of `package.json`, `tsconfig.json`, `astro.config.mjs`, `README.md`, ` .gitignore `, `public/.nojekyll`, `public/robots.txt`, `public/site.webmanifest`, ` .github/workflows/deploy.yml `.
2. `git ls-files` and recursive directory listings of `src/`, `public/`, `docs/`, ` .github/ `.
3. `ConvertFrom-Json -AsHashtable` on `package-lock.json` to extract resolved versions/engine constraints without editing the file.
4. Inspection of `dist/`: file list, `sitemap-index.xml`, `sitemap-0.xml`, canonical/OG tags in `index.html` and `404.html`, count of `class="app-card ` matches, hashed CSS/font names.
5. Repository-wide `Select-String` for `/img/discount-hunter` (zero hits) versus `/img/discounthunter` (used).
6. GitHub Releases API (`api.github.com/repos/actions/<action>/releases/latest`) and raw `action.yml` fetches for tags v3/v4/v5 of `upload-pages-artifact` to substantiate `11.9`.
7. `git status --short` before and after: clean; only this report file was written.
