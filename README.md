# juggybob.github.io

Portfolio for **Ivan**, published under the online alias **JuggyBob**. Eleven independent projects, each with a detailed presentation, real screenshots, source links and an issue tracker.

Live site: <https://juggybob.github.io/>

## Routes

| Route | Content |
| --- | --- |
| `/` | Hero, eleven-project catalogue, selected screens, about Ivan, final CTA |
| `/apps/` | Project index with all eleven cards |
| `/apps/ironpulse/` | Android workout logger |
| `/apps/calcsuite/` | Android calculator and mathematics toolkit |
| `/apps/discount-hunter/` | Android game-deal feed |
| `/apps/codescope/` | Windows code-analysis front end |
| `/apps/pixelforge/` | Windows media-processing studio |
| `/apps/androidforge/` | Rust CLI, MCP server and desktop companion for Android agent automation |
| `/apps/decouple-anything/` | Rust CLI and MCP server for modularisation proofs |
| `/apps/repro-anything/` | Rust CLI and MCP server for structured bug reproduction |
| `/apps/polymath/` | Python evaluation harness for local AI agents |
| 404 | `noindex` page linking to every project |

The site is generated into `dist/` and hosted from the `JuggyBob/juggybob.github.io` repository at the domain root.

## Stack

- Astro 5 with TypeScript, static output, no UI framework.
- Plain CSS with custom properties; paper/ink light and dark themes; hard edges and hairline grids.
- Archivo and JetBrains Mono are self-hosted; there are no analytics, cookies or trackers. Star counters refresh from GitHub's unauthenticated public API, with caching and a rate-limit cooldown.
- Small vanilla scripts for theme switching, the mobile menu and progressive scroll reveals.
- Versions are looked up from GitHub releases at build time with a fallback and a five-second timeout.

Because the site is static, every project page is a generated `index.html` under `dist/apps/<slug>/`. Refreshing an individual route works on GitHub Pages.

## Design system

The visual language is an original instrument-catalog treatment: warm paper and near-black ink themes, a 1280 px rail with continuous 1 px borders, crosshair ticks at section corners, sticky mono HUD eyebrows, square buttons with inverted hover states, and per-project accent colours with contrast-safe ink for each theme. All descriptions and facts live in `src/data/projects.ts`; correcting a detail there updates the homepage, the catalog, the detail pages, the menu and the footer at once.

## Local development

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build locally
```

Add `?theme=light` or `?theme=dark` to any URL to preview a specific theme without changing the stored preference.

## Project layout

```text
src/assets/fonts/     self-hosted variable web fonts
src/components/       navigation, section shell, cards, hero, features, shots, get-it
src/data/             site metadata and the single source of truth for eleven projects
src/layouts/          BaseLayout (head, SEO, theme, navigation, footer)
src/pages/            homepage, project index, dynamic [slug] detail route, 404
src/styles/           global design tokens and base styles
public/img/           copied, genuine screenshots and icons for all eleven projects
```

The `public/img/` assets are copies of real screenshots from each project's repository. Original application repositories are never modified. A verified ZIP backup of the pre-overhaul site is stored under `A:\Projects\Archive\Backups\JuggyBobWebsite\` with a matching `_archive-manifest_JuggyBobWebsite_*.txt`.

## Deployment

`.github/workflows/deploy.yml` is the only publishing path. It runs on push to `main`, manual dispatch and a daily schedule, then checks out, installs with `npm ci`, runs `npm run build`, verifies the generated pages/assets, uploads `dist/` and deploys it through `actions/deploy-pages`. The GitHub Pages source must remain **GitHub Actions**; the legacy Jekyll build previously failed on Astro source files.

## Accuracy

Every description is grounded in the project's README, changelog, release notes, documentation and genuine screenshots. Where a project has no graphical interface, the site shows a terminal panel instead of inventing a screenshot. Benchmark-style items are described as original and unofficial - written in the style of known suites, not taken from them - and AI-assisted and agentic workflows are disclosed as implementation tools. No Discord server or issue form is presented; the Discord link points to Ivan's own profile.
