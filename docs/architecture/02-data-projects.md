# 02 — src/data/projects.ts (the projects data layer)

All line numbers below are actual, current line numbers in A:\Projects\Active\JuggyBobWebsite\src\data\projects.ts. The file is 547 lines long (last code line 546, line 547 is the trailing empty line). Claims are derived from the file and its direct consumers; external documentation was not trusted. Companion files are cited by their own verified line numbers.

## 1. File map at a glance

| Lines | What lives there |
| --- | --- |
| 1-8 | File header: declares itself the single source of truth for the nine projects; says descriptions are grounded in each repository README/changelog/release notes/docs/screenshots; says versions are refreshed from GitHub releases at build time and the literal version values are offline fallbacks. |
| 10-11 | Imports latestReleases and latestStars (both build-time, async). |
| 13 | ProjectKind union type. |
| 15-19 | Shot interface. |
| 21-24 | Feature interface. |
| 26-30 | Headline interface. |
| 32-66 | Project interface (the record schema). |
| 68-69 | Private object factories shot() and feature(). |
| 71-527 | The nine project records, in fixed order 01..09. |
| 529-534 | Mutation loop: overwrites version from latest GitHub release and injects stars. |
| 536-538 | isPortraitShot helper. |
| 540-544 | bySlug helper. |
| 546 | otherProjects helper. |

## 2. Types and interfaces

### 2.1 ProjectKind — line 13

export type ProjectKind = 'app' | 'desktop' | 'cli' | 'harness';

A closed four-value union. It is the only classification that drives behavior rather than just display: GetIt.astro:6-31 uses it to choose the heading, the explanatory body copy and the three check-list items; ProjectHero.astro:39 maps it to a short label (Android app / Desktop app / CLI + MCP / Evaluation harness). Distribution in the data: app x3 (IronPulse 78, Calculator Suite 128, Discount Hunter 180), desktop x2 (CodeScope 229, PixelForge 276), cli x3 (AndroidForge 327, Decouple Anything 375, Repro Anything 428), harness x1 (Polymath 480).

### 2.2 Shot — lines 15-19

interface Shot { src: string; alt: string; caption: string; }

All three fields required. src is a site-root image path under /img/ (mostly .webp, one .svg, several .png icons). alt is used verbatim on the img element (AppCard.astro:31, ProjectHero.astro:65, ShotGrid.astro:24). caption is used as figure caption (ProjectHero.astro:78, ShotGrid.astro:35) and as the full-size link aria-label (ShotGrid.astro:20). There is no aspect-ratio field; portrait detection is inferred from the src path (see 5.1).

### 2.3 Feature — lines 21-24

interface Feature { title: string; body: string; }

Required title/body pair. Rendered as an ordered list by FeatureGrid.astro:9-18, where title becomes an h3 and body a paragraph, with a zero-padded index. Every project has exactly six features (there is no schema enforcing this; it is a content convention).

### 2.4 Headline — lines 26-30

interface Headline { before: string; accent: string; after: string; }

Three-part H1: ProjectHero.astro:21 renders before + italicized accent + after. Note this accent is a word to emphasize, not the colour token named accent in Project (line 42). Same identifier name, different meaning; do not confuse them.

### 2.5 Project — lines 32-66, field by field

| Line | Field | Type | Optional? | Why it exists / where it is used |
| --- | --- | --- | --- | --- |
| 33 | slug | string | no | Stable identity key. Drives routes via getStaticPaths ([slug].astro:13), card hrefs (AppCard.astro:19), CSS class app-<slug> (AppCard.astro:18, [slug].astro:27, index.astro:53), the bySlug/otherProjects lookups (540-546) and the build-time data lookups (531, 533). Must match a key in repositories.ts:2-10. |
| 34 | index | string | no | Two-digit display number ('01'..'09'). Shown as a tab chip (AppCard.astro:24, ProjectHero.astro:16) and as the base for derived section numbers via Number(index) + 1..5 in [slug].astro:28,32,36,46,50,58. |
| 35 | name | string | no | Display name; also used in page titles ([slug].astro:22), headings and aria labels. |
| 36 | category | string | no | Short human taxonomy, e.g. 'Android · Workout logging'. Rendered on cards, hero kicker, homepage screens, footer/section notes. |
| 37 | status | string | no | Free-text lifecycle label; authoritative nowhere else. Rendered in hero meta (ProjectHero.astro:41) and as the Highlights section note ([slug].astro:32). Several values embed a version number (see F3). |
| 38 | kind | ProjectKind | no | Behavioral switch for GetIt and label switch for ProjectHero; see 2.1. |
| 39 | tagline | string | no | One-line pitch on cards (AppCard.astro:46) and in the detail page document title ([slug].astro:22). |
| 40 | headline | Headline | no | The three-part emphasized H1 on detail pages. |
| 41 | summary | string | no | Long lede. Used as the detail page meta description ([slug].astro:23) and the hero lede (ProjectHero.astro:24). |
| 42 | accent | string | no | Hex colour token (e.g. #5fe08c). Declared but never read by any component; the actual theming is duplicated in global.css:93-102. See F1. |
| 43 | accentInk | string | no | Foreground/ink counterpart to accent (e.g. #04140a), also unused in TS; dark-mode overrides exist only in global.css:104-112. See F1. |
| 44 | icon | string | no | Square icon path. Used on cards (AppCard.astro:40), detail hero (ProjectHero.astro:13), the homepage icon grid (index.astro:54) and the decorative Orbit (Orbit.astro:21). |
| 45 | hero | Shot | no | Primary image. Drives card image (AppCard.astro:28-36), detail hero image (ProjectHero.astro:62-71), the fallback image in TerminalPanel.astro:17-24 and the OG/social image via image={project.hero.src} ([slug].astro:24). |
| 46 | shots | Shot[] | no | Gallery images. Empty for Polymath (497) by design. Its length is the switch that chooses hero image vs terminal block (ProjectHero.astro:56) and whether a Screens section is rendered ([slug].astro:38). |
| 47 | features | Feature[] | no | Six highlight cards on the detail page via FeatureGrid. |
| 48 | platforms | string | no | Badge text on cards (AppCard.astro:49), hero meta (ProjectHero.astro:37) and Get it section note ([slug].astro:46). |
| 50 | license | string | no | Verified long-form licence fact (comment at 49 says checked against LICENSE files and package metadata). Used as the title tooltip on badges (AppCard.astro:50, ProjectHero.astro:43, GetIt.astro:85) and as small print beside the licence class (GetIt.astro:86). |
| 51 | licenseClass | union | no | One of 'Open source', 'Source available', 'No license specified'. This is the visible badge text in AppCard.astro:50, ProjectHero.astro:43 and GetIt.astro:86. See section 7. |
| 52 | licenseUrl | string | no | Link target for the licence row in GetIt.astro:85. Usually a LICENSE blob URL; Decouple Anything deliberately points at Cargo.toml (406). |
| 54 | downloads? | array of label/url | yes | Verified prebuilt release assets (comment at 53). Present only for the two Rust CLIs at v0.1.1 (414-420, 467-472). Rendered as a Prebuilt binaries link list in GetIt.astro:89-102; its presence also changes GetIt body copy (lines 21-23). |
| 56 | stars? | number or null | yes | Build-time GitHub star snapshot (comment at 55). Always injected by line 533, never written literally in any record. null means the API could not be reached, which StarCount.astro:9,20,26 renders as unavailable (dash, aria-busy=true) rather than a fake zero. |
| 58 | version | string | no | Fallback public version (comment at 57). Overwritten at 532 by the latest GitHub release when available. The literal 'unversioned' (510) is a sentinel that GetIt.astro:63 translates to 'No semantic version'. |
| 59 | repo | string | no | Repository URL; primary link on every page. StarCount.astro:8 also derives the client-side API repo by stripping https://github.com/ from it. |
| 60 | issues | string | no | Issue tracker URL (hero buttons, share bar, Get it link list). |
| 61 | releases | string | no | Releases URL; primary Get it button target for everything except Polymath (GetIt.astro:33-39). Polymath uses .../releases rather than .../releases/latest (513). |
| 62 | docs | string | no | Documentation URL; documentation link everywhere and the primary button for Polymath (GetIt.astro:33). Repro Anything uses a version-pinned docs.rs URL (464); see F2. |
| 63 | crate? | string | no | crates.io URL; only Decouple Anything (412) and Repro Anything (465) have it. Rendered conditionally in ProjectHero.astro:31-33 and GetIt.astro:78-84. |
| 64 | terminal? | string[] | no | Lines of a shell session. Only Polymath (515-524) has it. Joined with newline in TerminalPanel.astro:15. |
| 65 | note? | string | no | Extra caveat shown only in GetIt.astro:59. Present on 7 records: Calculator Suite 172, CodeScope 268, PixelForge 319, AndroidForge 367, Decouple Anything 413, Repro Anything 466, Polymath 525. IronPulse and Discount Hunter have none. |

There is deliberately no checks field. The checks shown in Get it are computed from kind in GetIt.astro:26-31: app = No account / No tracking / Checksums published; desktop = Runs locally / No account / Checksums published; cli and harness = Local-first / No hosted service / Public repository. GetIt.astro:6-24 similarly derives the heading and body copy from kind (with one special case: no downloads means build-from-source copy at 23).

### 2.6 Factories — lines 68-69

const shot = (src, alt, caption): Shot => ({ src, alt, caption });
const feature = (title, body): Feature => ({ title, body });

Pure, non-exported object factories. They remove repetition across roughly 50 shot/feature literals and guarantee the exact object shape; they perform no validation of paths, alt text or lengths. They are called inline inside every record (e.g. 90-103, 104-111).

## 3. The nine records in full (lines 71-527)

Order is fixed by the array literal; index strings 01..09 match array order. Per-record line ranges: IronPulse 72-121, Calculator Suite 122-173, Discount Hunter 174-222, CodeScope 223-269, PixelForge 270-320, AndroidForge 321-368, Decouple Anything 369-421, Repro Anything 422-473, Polymath 474-526.

### 3.1 IronPulse — lines 72-121

- slug ironpulse (73), index 01 (74), name IronPulse (75), category 'Android · Workout logging' (76), status 'Actively maintained' (77), kind app (78).
- tagline (79): 'Offline workout logging that keeps every number.'
- headline (80-84): before 'Train with ' / accent 'numbers' / after ' you can trust.'
- summary (85-86): 'A full workout logger for strength training and calisthenics. Log quick sessions or follow planned routines, use supersets, drop sets and warm-ups, then study months of progress. It works offline, needs no account and ships with 1,334 exercises, local backups and an optional bring-your-own-provider AI coach.'
- accent #5fe08c (87), accentInk #04140a (88), icon /img/ironpulse/icon.png (89).
- hero (90-94): src /img/ironpulse/home.webp; alt 'IronPulse home dashboard with today’s workout, weekly plan and activity heat map.'; caption 'Home · Today, week strip and progress cards'.
- shots (95-103), seven, each with a full alt sentence: /img/ironpulse/plan.webp (Plan · reusable routines and weekly schedules); /img/ironpulse/workout.webp (Workout · supersets, warm-ups and RIR/RPE); /img/ironpulse/history.webp (History · full-screen filtering by date and exercise); /img/ironpulse/progress.webp (Progress · analytics and estimated one-rep max); /img/ironpulse/appearance.webp (Appearance · themes, accents, fonts and layouts); /img/ironpulse/export.webp (Data · portable ZIP exports and local backups); /img/ironpulse/superset.webp (Editor · ordered routines with set defaults).
- features (104-111), six: Workout logging; Routines and schedules; Progress and history; Optional AI coach; Made to fit you; Your data stays yours. Bodies describe per-set reps/weight/time/duration/effort with supersets, drop sets and warm-ups; reusable routines and a seven-day schedule; a twelve-month heat map and filterable history; a bring-your-own-provider chat with data access off by default and approval-gated proposals; four themes/eight accents/eleven fonts/eight languages; .ironpulse ZIP exports with checksums and a verified update checker.
- platforms (112): 'Android 7.1+ · portrait'.
- licence (113-115): 'PolyForm Noncommercial 1.0.0 (CC BY-NC-SA 4.0 for files at or before v3.0.0)'; class 'Source available'; URL https://github.com/JuggyBob/IronPulse/blob/main/LICENSE.
- version fallback 5.2.0 (116); repo https://github.com/JuggyBob/IronPulse (117), issues .../issues (118), releases .../releases/latest (119), docs .../tree/main/docs (120). No optional fields (no note, downloads, crate or terminal).

### 3.2 Calculator Suite — lines 122-173

- slug calcsuite (123), index 02 (124), name Calculator Suite (125), category 'Android · Mathematics toolkit' (126), status 'Actively maintained' (127), kind app (128).
- tagline (129): 'Sixty-six calculators in one offline app.'
- headline (130-134): 'All the maths you need, ' / 'offline' / '.'.
- summary (135-136): 'A calculator app built around sixty-six tools in nine categories. Alongside the everyday keypad are a scientific calculator with a full fx layer, a calculus workbench with function graphing, an electrical circuit editor, and an AI problem solver you connect to your own provider. Explanations are written out step by step.'
- accent #2fd39a (137), accentInk #022018 (138), icon /img/calcsuite/icon.png (139).
- hero (140-144): /img/calcsuite/calculator.webp; alt 'Calculator Suite keypad in the dark Amoled theme.'; caption 'Calculator · keypad, memory and history'.
- shots (145-154), eight, paths /img/calcsuite/<name>.webp: scientific (2nd functions, answers and memory); graphing (derivatives and area); tools (searchable categories and the AI solver); preferences (language, font, themes and accent); circuits (a rebuilt editor with a part shelf); explanations (definition through verification); converters (twenty-three unit conversions); accent (custom colour selection).
- features (155-162): Sixty-six tools; Scientific and calculus; Electrical circuits; AI problem solver; Worked explanations; Personalised and private. Bodies mention nine categories, an fx layer, eleven calculators backed by modified nodal analysis, a self-configured provider, a nine-part explanation accordion, seven languages and sixty-three fonts.
- platforms (163): 'Android 8.0+ · portrait'.
- licence (164-166): 'PolyForm Noncommercial 1.0.0'; class 'Source available'; URL https://github.com/JuggyBob/CalculatorSuiteAndroid/blob/main/LICENSE.
- version fallback 4.0.1 (167); repo https://github.com/JuggyBob/CalculatorSuiteAndroid (168), issues (169), releases/latest (170), docs .../tree/main/docs (171).
- note (172): 'The optional AI solver, currency rates and update check are the only network-aware features; all calculators work offline.'

### 3.3 Discount Hunter — lines 174-222

- slug discount-hunter (175), index 03 (176), name Discount Hunter (177), category 'Android · Game deals' (178), status 'Actively maintained' (179), kind app (180).
- tagline (181): 'Every Steam, GOG and Epic discount in one feed.'
- headline (182-186): 'One feed for ' / 'every' / ' storefront.'.
- summary (187-188): 'Discount Hunter merges daily discounts from Steam, GOG and the Epic Games Store into a single Android feed. Search across stores, compare prices in the currency each store actually quoted, save games to a wishlist and get notified when they go on sale or become free. The 1.2.0 appearance update added an AMOLED theme, fifteen fonts and custom accents.'
- accent #b490ff (189), accentInk #120626 (190), icon /img/discounthunter/icon.png (191).
- hero (192-196): /img/discounthunter/feed.webp; alt 'Discount Hunter deals feed with 50/50 artwork rows and the seven-day strip.'; caption 'Deals · three stores, one daily list'.
- shots (197-204), six, paths /img/discounthunter/<name>.webp: appearance (AMOLED, fonts and accent colours); settings (six focused subscreens); search (one deduplicated result per game); detail (artwork, metadata and offers); wishlist (saved games and sale state); where-to-buy (prices in each store’s currency).
- features (205-212): One daily feed; Search and compare; Wishlist and alerts; Prices without guesses; Appearance controls; Private by default. Includes Doze-aware, reboot-safe background checks, no API keys and no price relabelling.
- platforms (213): 'Android 7.0+ · portrait'.
- licence (214-216): 'Apache License 2.0'; class 'Open source'; URL https://github.com/JuggyBob/DiscountHunterAndroid/blob/main/LICENSE.
- version fallback 1.2.0 (217); repo https://github.com/JuggyBob/DiscountHunterAndroid (218), issues (219), releases/latest (220), docs .../blob/main/README.md (221). No note, downloads, crate or terminal.

### 3.4 CodeScope — lines 223-269

- slug codescope (224), index 04 (225), name CodeScope (226), category 'Windows · Code analysis' (227), status 'Stable release' (228), kind desktop (229).
- tagline (230): 'A native Windows front end for the scc engine.'
- headline (231-235): 'Measure a codebase without a ' / 'terminal' / '.'.
- summary (236-237): 'CodeScope bundles a pinned, frozen copy of the scc code-analysis engine and gives it a native Windows interface. Pick a folder, choose which report sections to include, read the dashboard or export a self-contained HTML infographic, and revisit earlier runs. It never makes a network request and never writes into the folder it analyses.'
- accent #3ad7de (238), accentInk #02201f (239), icon /img/codescope/icon.png (240).
- hero (241-245): /img/codescope/report.webp; alt 'The CodeScope in-app report dashboard on Windows.'; caption 'Report · overview metrics and language breakdown'.
- shots (246-250), three: setup (folder selection and report switches); report-doc (self-contained HTML report); config-doc (section switches and options). Paths /img/codescope/*.webp.
- features (251-258): Native setup; Readable report; Every switch matters; Shareable export; Run history; Frozen and offline. Notes Windows folder picker, Git-repo detection, thirty-run history and scc 4.1.0 pinned at a recorded commit with per-file hashes, no NuGet, no network and no writes.
- platforms (259): 'Windows 10 1809+ / 11 · x64'.
- licence (260-262): 'MIT License'; class 'Open source'; URL https://github.com/JuggyBob/CodeScope/blob/main/LICENSE.
- version fallback 1.0.0 (263); repo https://github.com/JuggyBob/CodeScope (264), issues (265), releases/latest (266), docs .../blob/main/README.md (267).
- note (268): 'Portable build about 11 MB; installer about 65 MB; self-contained package about 68 MB.'

### 3.5 PixelForge — lines 270-320

- slug pixelforge (271), index 05 (272), name PixelForge (273), category 'Windows · Media studio' (274), status 'v2.0.0 released' (275), kind desktop (276).
- tagline (277): 'A complete local media-processing studio.'
- headline (278-282): 'One ' / 'studio' / ' for every media job.'.
- summary (283-284): 'PixelForge is a local Windows media studio, far more than a file converter. It converts images, audio, video, documents, ebooks and archives; normalises loudness; upscales images and video with AI models; runs OCR into editable documents; and chains work into visual pipelines, watch folders and a verified queue. Everything runs on-device.'
- accent #8b5cf6 (285), accentInk #312e81 (286), icon /img/pixelforge/icon.png (287).
- hero (288-292): /img/pixelforge/home.webp; alt 'The PixelForge studio dashboard on Windows.'; caption 'Studio · converter, tools, upscalers and queue'.
- shots (293-301), seven, paths /img/pixelforge/*.webp: media-tools (LUFS loudness and denoising); ai-upscaling (Real-ESRGAN, Waifu2x and more); video-upscaler (super-resolution and frame interpolation); image-converter (images, ebooks and archives); pipelines (repeatable processing chains); ocr (editable DOCX and PDF output); queue (verified jobs and history).
- features (302-309): Broad conversion; Image upscaling; Video super-resolution; Audio and image tools; OCR documents; Pipelines and privacy. Bodies list Real-CUGAN, SwinIR, SPAN, SCUNet and NAFNet, RIFE 4.25 interpolation, EBU R128, RNNoise, PP-OCRv6 and runtime capability probing.
- platforms (310): 'Windows 10/11 · x64'.
- licence (311-313): 'Apache License 2.0'; class 'Open source'; URL https://github.com/JuggyBob/PixelForge/blob/main/LICENSE.
- version fallback 2.0.0 (314); repo https://github.com/JuggyBob/PixelForge (315), issues (316), releases/latest (317), docs .../tree/main/docs (318).
- note (319): 'Windows x64 only. Optional AI model downloads are large; u2netp and RNNoise are bundled.'

### 3.6 AndroidForge — lines 321-368

- slug androidforge (322), index 06 (323), name AndroidForge (324), category 'Rust · Agent tooling' (325), status 'v1.1.0 · in development' (326), kind cli (327).
- tagline (328): 'Android automation built for coding agents.'
- headline (329-333): 'Let agents drive Android ' / 'reliably' / '.'.
- summary (334-335): 'A native Rust CLI and stdio MCP server that gives coding agents structured, bounded ways to work with Android devices and emulators. Sessions have explicit ownership so two agents cannot fight over a device, workflows are project-aware, and failed UI steps collect evidence automatically. An optional native desktop companion shows sessions, ownership and triage, but the CLI works on its own.'
- accent #22c55e (336), accentInk #052e16 (337), icon /img/androidforge/icon.png (338).
- hero (339-343): /img/androidforge/tool-database.webp; alt 'The AndroidForge desktop companion tool database.'; caption 'Desktop companion · searchable tool database'.
- shots (344-349), four, paths /img/androidforge/*.webp: ownership (sessions, leases and device owners); triage (deterministic diagnosis and evidence); overview (environment and project state); setup (validating the local toolchain).
- features (350-357): Agent-first contracts; Sessions and ownership; Project-aware workflows; Structured interaction; Evidence and triage; Companion, not dependency. Mentions JSON on stdout, stable error codes, per-device locks, .androidforge/project.toml, accessibility selectors and an egui companion that talks over JSON.
- platforms (358): 'Windows · CLI + optional desktop'.
- licence (359-361): 'MIT License'; class 'Open source'; URL https://github.com/JuggyBob/AndroidForge/blob/main/LICENSE.
- version fallback 1.1.0 (362); repo https://github.com/JuggyBob/AndroidForge (363), issues (364), releases/latest (365), docs .../blob/main/README.md (366).
- note (367): 'Verified on physical devices running custom ROMs as well as emulators. Several issues remain open in the repository.' No downloads, crate or terminal.

### 3.7 Decouple Anything — lines 369-421

- slug decouple-anything (370), index 07 (371), name Decouple Anything (372), category 'Rust · CLI + MCP' (373), status 'v0.1.1 released' (374), kind cli (375).
- tagline (376): 'Decompose a monolith with proofs.'
- headline (377-381): 'Modularise with parity and performance ' / 'proofs' / '.'.
- summary (382-383): 'A local-first Rust CLI and stdio MCP server for taking a monolith apart safely. It builds a coupling graph, scores seams, plans staged changes, records parity cases and holdouts, benchmarks baseline against candidate, and only then evaluates a fail-closed gate. Every step can be undone byte-for-byte.'
- accent #2d81ff (384), accentInk #1659c4 (385), icon /img/decouple-anything/icon.png (386).
- hero (387-391): /img/decouple-anything/demo.svg (the only SVG hero); alt 'A terminal capture of Decouple Anything help and status output.'; caption 'CLI · real captured help and status output'.
- shots (392-394), one: /img/decouple-anything/terminal.webp; alt 'A Decouple Anything terminal session.'; caption 'Workflow · analyse, plan, parity, gate'.
- features (395-402): Coupling graph (tree-sitter over JS/TS/TSX/Python); Seam planning; Parity proofs (sealed holdouts, mutation checks, SHA-256 locks); Performance proofs (bootstrap/corrected statistics); Fail-closed gate (disjoint exit codes); Byte-exact undo (receipts and a global promotion lock).
- platforms (403): 'Windows / Linux · CLI + stdio MCP'.
- licence (404-406): license 'MIT declared in package metadata; no LICENSE file in the repository'; class 'No license specified'; licenseUrl https://github.com/JuggyBob/decouple-anything/blob/main/Cargo.toml. This is the deliberate nuance documented in section 7.
- version fallback 0.1.1 (407); repo https://github.com/JuggyBob/decouple-anything (408), issues (409), releases/latest (410), docs .../blob/main/README.md (411), crate https://crates.io/crates/decouple-anything (412).
- note (413): 'Version 0.1.1 is published on crates.io and as prebuilt binaries for macOS (Intel and Apple Silicon), Windows x64 and Linux x64. The repository declares MIT in package metadata but has no LICENSE file.'
- downloads (414-420), five assets; exact URLs in section 8. No terminal field.

### 3.8 Repro Anything — lines 422-473

- slug repro-anything (423), index 08 (424), name Repro Anything (425), category 'Rust · CLI + MCP' (426), status 'v0.1.1 released' (427), kind cli (428).
- tagline (429): 'From failure to minimal reproduction.'
- headline (430-434): 'Reproduce bugs ' / 'before' / ' you fix them.'.
- summary (435-436): 'A local-first Rust CLI and stdio MCP server that turns an untrusted failure artifact into a bounded causal brief and a minimal reproduction. It ingests stacks, CI archives, Sentry events and agent transcripts with redaction and taint checks, shrinks the failing case deterministically and writes a re-checkable red-to-green proof record.'
- accent #e11d74 (437), accentInk #500724 (438), icon /img/repro-anything/icon.png (439).
- hero (440-444): /img/repro-anything/demo.webp; alt 'A terminal capture of Repro Anything running detect, brief and verify.'; caption 'CLI · animated detect, brief and verify demo'.
- shots (445-447), one: /img/repro-anything/demo.webp (the same file as the hero); alt 'A still from the Repro Anything terminal demo.'; caption 'Terminal · a real CLI session'. See F7.
- features (448-455): Four ingest adapters; Redaction and taint; Causal brief; Minimal reproduction; Red to green proof; Honest verdicts. Bodies cover text stacks, Actions ZIPs, Sentry JSON and JSONL; five causal dimensions; bounded ddmin; three red and three green observations; frozen verdicts including INCONCLUSIVE (the shipped harness currently reports INCONCLUSIVE).
- platforms (456): 'Windows / Linux · CLI + stdio MCP'.
- licence (457-459): 'MIT License'; class 'Open source'; URL https://github.com/JuggyBob/repro-anything/blob/main/LICENSE.
- version fallback 0.1.1 (460); repo https://github.com/JuggyBob/repro-anything (461), issues (462), releases/latest (463), docs https://docs.rs/repro-anything/0.1.1/repro_anything/ (464, version-pinned), crate https://crates.io/crates/repro-anything (465).
- note (466): 'Version 0.1.1 is published on crates.io and as prebuilt binaries for macOS Apple Silicon, Windows x64 and Linux x64. The visual demo is a real terminal capture.'
- downloads (467-472), four assets; exact URLs in section 8. No terminal field.

### 3.9 Polymath — lines 474-526

- slug polymath (475), index 09 (476), name Polymath (477), category 'Python · Agent evaluation' (478), status 'Unofficial harness' (479), kind harness (480).
- tagline (481): 'A local checkup for coding agents and models.'
- headline (482-486): 'Test an agent across knowledge and ' / 'repair' / '.'.
- summary (487-488): 'Polymath is an original evaluation harness for locally running, OpenAI-compatible model servers, designed and maintained by Ivan with AI-assisted workflows used as tools for implementation. It submits questions, collects and scores answers, and drives code-repair fixtures in four languages with hidden tests. Its items are written in the style of well-known benchmarks, not taken from them, and results are explicitly single-machine observations rather than official scores.'
- accent #f59e0b (489), accentInk #451a03 (490), icon /img/polymath/icon.png (491).
- hero (492-496): /img/polymath/icon.png (the icon doubles as the hero because there is no GUI); alt 'Polymath typographic icon.'; caption 'No graphical interface · a command-line harness'.
- shots (497): empty array. This is the only project with no shots, so ProjectHero.astro:55-87 renders the TerminalPanel instead of a hero figure, and [slug].astro:37-43 replaces the Screens section with an explanatory sentence.
- features (498-505): Knowledge and research; Math and traps; Code repair fixtures; BrowseComp-style tasks; Reports you can inspect; No official claims. Bodies mention exact/letter/rubric scoring, AIME-style integers, Python/C++/JS/Rust fixtures with hidden tests, optional web-search tasks and per-question Markdown reports.
- platforms (506): 'Python · local model server'.
- licence (507-509): 'Apache License 2.0'; class 'Open source'; URL https://github.com/JuggyBob/polymath/blob/main/LICENSE.
- version fallback 'unversioned' (510); repo https://github.com/JuggyBob/polymath (511), issues (512), releases https://github.com/JuggyBob/polymath/releases (513, no /latest), docs .../blob/main/README.md (514).
- terminal (515-524), eight lines: a comment to start any OpenAI-compatible local server; llama-server -m model.gguf -c 32768 --port 8080; blank; a comment about running a suite with a label; python <qa-runner> --port 8080 --label local-check; blank; two comments about repair fixtures and hidden tests.
- note (525): 'No releases, no graphical UI and no crates.io package. The project does not yet use semantic versioning.' No downloads, crate or shots.

## 4. The mutation loop — lines 529-534

// Prefer the published GitHub release over the fallback literal.
for (const project of projects) {
  const release = latestReleases[project.slug];
  if (release) project.version = release.version;
  project.stars = latestStars[project.slug]?.count ?? null;
}

Exact logic:

- Runs once, at module evaluation, after the array literal is built and before any consumer can read the exports. Because ES module exports are live bindings, every importer sees the mutated objects; there is no second pass and no client-side re-run.
- It iterates the nine mutable object literals in place (const project is a reference; properties are not frozen). Nothing is cloned, so all consumers share the exact same objects. Any later code that mutated a project would be visible everywhere.
- Lines 531-532: picks latestReleases[project.slug]. latestReleases is built in latest-releases.ts:75-80 from the keys of REPOSITORIES (repositories.ts:2-10), not from projects.ts itself. A release object is only produced when GitHub /releases/latest responds OK and its tag passes versionFromTag (latest-releases.ts:24-27: strips a leading v and requires digits/dots only, so v2.0.0-beta.1 is rejected). On any failure the helper returns null and the literal fallback at 116/167/217/263/314/362/407/460/510 survives. publishedAt and url on LatestRelease are never consumed here.
- Line 533: unconditionally assigns stars. Optional chaining yields null if the slug has no entry in latestStars (also keyed by REPOSITORIES); ?? then keeps null rather than converting it to zero. So a project present in projects.ts but absent from repositories.ts would silently keep its fallback version and an unavailable star state. Today all nine slugs align exactly across the three files.
- Build-time cost: both imported modules use top-level await over Promise.all of nine requests with a 5 second AbortSignal timeout each (latest-releases.ts:22; latest-stars.ts fetch), so importing projects.ts can block up to roughly five seconds at build or dev-server start; failures are warnings only, never build errors. GITHUB_TOKEN is read only in those build modules (deploy.yml:44-47 supplies it).
- Implication: version and stars are snapshots baked into static HTML. The daily scheduled rebuild (deploy.yml:7-10, cron 17 4 * * *) is the only mechanism that refreshes them. See section 9.

## 5. Helper functions — lines 536-546

### 5.1 isPortraitShot — 536-538

/** Phone captures are portrait; render them in a taller frame. */
export const isPortraitShot = (src) =>
  /\/img\/(ironpulse|calcsuite|discounthunter)\//.test(src);

Returns true only when the path contains /img/ironpulse/, /img/calcsuite/ or /img/discounthunter/. It is pure and synchronous, and is used by AppCard.astro:28, ProjectHero.astro:62, ShotGrid.astro:6 and 21, and index.astro:71 and 77 to add the media-frame--portrait class. Edge cases: matching is unanchored (any src containing that substring matches, though all current paths begin with /img/); it is slug-based, so adding a fourth portrait app or renaming an image folder changes layout without any data change; a vector icon under one of those folders would also match. See F4.

### 5.2 bySlug — 540-544

export const bySlug = (slug) => {
  const project = projects.find((item) => item.slug === slug);
  if (!project) throw new Error('Unknown project: ' + slug);
  return project;
};

Linear scan with strict equality (case-sensitive). Returns the shared object from the array, not a copy. Throws on an unknown slug (fail fast). There is no current consumer inside src/ — it is exported as a public helper (for scripts/tests) — so its edge-case behavior is only contractual. Duplicate slugs would silently return the first one; there is no uniqueness check anywhere.

### 5.3 otherProjects — line 546

export const otherProjects = (slug) => projects.filter((item) => item.slug !== slug);

Returns a new array of the other eight shared objects, preserving source order; does not mutate anything. Used once, at [slug].astro:17, to feed FamilyGrid (eight cards at [slug].astro:50-55). Edge case: an unknown slug returns all nine projects rather than throwing, which is asymmetric with bySlug; harmless today because the slug always comes from getStaticPaths. See F8.

## 6. Consumption map (why this is the single source of truth)

Import sites, all line-numbered from the current source tree:

- src/pages/index.astro:8-9 import projects and isPortraitShot; lines 52-58 build the icon grid, 63 maps AppCard for all nine, 70-88 show the first four heroes as selected screens, 71/77 use isPortraitShot.
- src/pages/apps/index.astro:6 imports projects; line 14 prints the projects.length cards note; line 24 maps AppCard for all nine. The category prose at 28-33 hardcodes project names.
- src/pages/apps/[slug].astro:10 imports projects and otherProjects; 12-14 getStaticPaths creates one static route per record; 16-18 derives the family; 22-25 derives title/description/OG image/canonical from record fields; 28-60 build six SectionFrames from index, name, category, status, platforms, features, shots and GetIt.
- src/pages/404.astro:3 imports projects and maps them into the not-found navigation (line 17).
- src/components/Orbit.astro:2 imports projects; line 16 uses a 6x6 grid with modulo projects.length to place icons (36 positions / 9 projects = each appears four times).
- src/components/SiteFooter.astro:3 imports projects; line 24 links every project, line 40 links the first four docs URLs.
- src/components/AppCard.astro:2-3 imports the Project type and isPortraitShot; consumes index, category, hero, icon, name, tagline, platforms, license, licenseClass and StarCount.
- src/components/ProjectHero.astro:2-3 imports the type and isPortraitShot; consumes icon, index, category, headline, summary, name, repo, issues, docs, crate, kind, status, license, licenseClass, shots and hero; delegates to TerminalPanel and StarCount.
- src/components/ShotGrid.astro:2-3 imports Shot and isPortraitShot; renders src/alt/caption and uses shot count for layout.
- src/components/FeatureGrid.astro:2 imports Feature; renders title/body.
- src/components/FamilyGrid.astro:2 imports Project; maps AppCard.
- src/components/TerminalPanel.astro:2 imports Project; uses terminal/name/hero fields.
- src/components/StarCount.astro:2 imports Project; derives repo from project.repo and reads stars.
- src/components/GetIt.astro:2 imports Project; reads kind, downloads, note, version, slug, releases, docs, repo, issues, crate, license and licenseUrl; derives label/body/checks/primaryTarget/primaryLabel.
- Build pipeline: package.json build script is astro check && astro build, so type errors in this file fail deployment; deploy.yml:59-63 enumerates all nine generated project pages and 77-82 asserts exactly nine cards on the homepage.

Result: routes, SEO metadata, cards, galleries, highlights, download links, licence disclosure, star counts and social images all come from these nine objects. Editing a field here changes every page consistently; that is what makes the file the single source of truth. The exceptions (duplicated colour tokens and star repo identity) are called out in section 10.

## 7. Licence classification

licenseClass (51) is a closed three-way classification. Current distribution:

- Open source (6): Discount Hunter 214-216, CodeScope 260-262, PixelForge 311-313, AndroidForge 359-361, Repro Anything 457-459, Polymath 507-509. Each has a conventional licence string and a LICENSE blob URL.
- Source available (2): IronPulse 113-115 and Calculator Suite 164-166, both PolyForm Noncommercial 1.0.0. IronPulse additionally records a historical dual licence: CC BY-NC-SA 4.0 for files at or before v3.0.0. Noncommercial terms motivate Source available rather than Open source.
- No license specified (1): Decouple Anything 404-406.

The Decouple Anything nuance is deliberate, not an omission. The string at 404 says MIT is declared in package metadata but there is no LICENSE file in the repository; consequently the badge text at 405 is No license specified, and licenseUrl at 406 points to /blob/main/Cargo.toml rather than a LICENSE file so visitors can inspect the declaration themselves. The note at 413 repeats the caveat, and GetIt.astro:85-86 surfaces both the class and the long string, so a reader sees the distinction. This is a conservative classification: metadata alone is not treated as a granted licence.

## 8. v0.1.1 releases and download assets

Both Rust CLIs declare version 0.1.1 (407, 460), status 'v0.1.1 released' (374, 427), crate links (412, 465) and notes saying 0.1.1 is on crates.io with prebuilt binaries (413, 466). No other project has downloads.

Decouple Anything downloads (414-420) — five entries, asset names carry the v0.1.1 prefix:

- macOS Apple Silicon — https://github.com/JuggyBob/decouple-anything/releases/download/v0.1.1/decouple-anything-v0.1.1-aarch64-apple-darwin.tar.gz (415)
- macOS Intel — https://github.com/JuggyBob/decouple-anything/releases/download/v0.1.1/decouple-anything-v0.1.1-x86_64-apple-darwin.tar.gz (416)
- Windows x64 — https://github.com/JuggyBob/decouple-anything/releases/download/v0.1.1/decouple-anything-v0.1.1-x86_64-pc-windows-msvc.tar.gz (417)
- Linux x64 — https://github.com/JuggyBob/decouple-anything/releases/download/v0.1.1/decouple-anything-v0.1.1-x86_64-unknown-linux-gnu.tar.gz (418)
- SHA-256 checksums — https://github.com/JuggyBob/decouple-anything/releases/download/v0.1.1/SHA256SUMS (419)

Repro Anything downloads (467-472) — four entries, asset names do NOT carry the version prefix, the Windows asset is a .zip and the checksum file has a different name:

- macOS Apple Silicon — https://github.com/JuggyBob/repro-anything/releases/download/v0.1.1/repro-anything-aarch64-apple-darwin.tar.gz (468)
- Windows x64 — https://github.com/JuggyBob/repro-anything/releases/download/v0.1.1/repro-anything-x86_64-pc-windows-msvc.zip (469)
- Linux x64 — https://github.com/JuggyBob/repro-anything/releases/download/v0.1.1/repro-anything-x86_64-unknown-linux-gnu.tar.gz (470)
- SHA-256 checksums — https://github.com/JuggyBob/repro-anything/releases/download/v0.1.1/SHA256SUMS.all (471)

Why these assets matter: GetIt.astro:89-102 renders each entry as a labelled release-asset link under Prebuilt binaries, and GetIt.astro:21-23 switches the explanatory copy to say prebuilt binaries and checksums are attached to the GitHub release. For CLI projects without downloads the copy instead tells readers to build from source. The checksum entries let users verify the binaries; the platform labels cover all four targets named in Decouple's note and the three named in Repro's note. These URLs are hardcoded per-release, so they do not follow the build-time version override (see F2).

## 9. Data integrity risks

1. Stale version snapshots. version (58) is baked at build time (531-532). deploy.yml:7-10 rebuilds daily at 04:17 UTC, so between builds the displayed version can lag a new GitHub release by up to about 24 hours. The browser never refreshes versions; only stars are refreshed client-side. The fallback literals become authoritative whenever the API fails, a tag is non-numeric, or an unrecognised slug is added.
2. Fallback version behavior. versionFromTag in latest-releases.ts:24-27 rejects any tag that is not purely digits and dots after stripping the leading v. A release tagged v0.1.1-beta or release-candidate silently leaves the older literal in place. Nothing in the UI signals that a fallback is being shown; GetIt.astro:63 prints it as an ordinary version.
3. Build-time vs live API mismatch for stars. The build snapshot at 533 is authoritative on a visitor's first page view: BaseLayout.astro:206-213 returns early when localStorage is empty and no aria-busy snapshot exists. Returning visitors or visitors with an unavailable snapshot fetch live counts (BaseLayout.astro:161-199) with a six-hour TTL, 15-minute retry and rate-limit cooldown. Two visitors can therefore see different counts for the same repo at the same instant, by design.
4. Two sources of repo identity. Build-time lookups use canonical REPOSITORIES keys (repositories.ts:2-10); StarCount.astro:8 derives its repo string from project.repo by string replacement. They currently agree for all nine, but editing repo in projects.ts alone would split them.
5. Unvalidated free text. No runtime schema or tests exist for the records; TypeScript only checks types, not that there are nine records, that slugs are unique, that paths exist under public/img, or that URLs are reachable. astro check in package.json catches missing required fields but not optional-field omissions or brand drift.
6. Derived text can contradict the overridden field. status strings and one summary embed literal version numbers while version itself is auto-updated (see F3).
7. Duplicated colour and asset data. accent/accentInk are duplicated in CSS (F1); the Repro Anything demo image is duplicated (F7).
8. Hardcoded cardinality. Nine/eight counts are repeated in prose, route checks and layout math (F5).

## 10. Bugs / defects / risks found (explicit)

### F1 — accent and accentInk are dead fields duplicated in CSS — Severity: Medium

Evidence: projects.ts:42-43 declare the fields; all nine records set them (87-88, 137-138, 189-190, 238-239, 285-286, 336-337, 384-385, 437-438, 489-490). A full scan of src/ finds no read of project.accent or project.accentInk. The real theming is global.css:93-102 (.app-<slug> sets --app and --app-ink) with dark-mode ink overrides at 104-112 that have no representation in the data. The light values currently match the data exactly, e.g. ironpulse #5fe08c/#04140a equals CSS line 93, decouple-anything #2d81ff/#1659c4 equals CSS line 99.
Impact: changing a colour in projects.ts has zero visual effect; changing CSS alone makes the data layer disagree with the UI; dark-mode values cannot be expressed in the data at all. Future agents are likely to edit the wrong place.
Proposed fix: either inject inline variables on the app-<slug> wrappers (AppCard.astro:18, [slug].astro:27, index.astro:53) from project.accent/project.accentInk and keep only dark overrides in CSS, or delete the two fields and document global.css as the sole theme source.

### F2 — Repro Anything docs URL is version-pinned while version auto-updates — Severity: Medium

Evidence: projects.ts:460 fallback version 0.1.1; projects.ts:464 docs = https://docs.rs/repro-anything/0.1.1/repro_anything/; mutation at 531-532 can replace version with a newer release. GetIt.astro:75-77 and ProjectHero.astro:30 use project.docs unchanged.
Impact: after any v0.1.2/v0.2.0 release the page can say Version 0.2.0 and link to 0.1.1 documentation. The pinned URL also breaks if that docs.rs version is removed.
Proposed fix: use the unversioned https://docs.rs/repro-anything, or update docs in the mutation loop from project.version using an explicit template in the record.

### F3 — status strings embed versions that the mutation loop does not update — Severity: Low/Medium

Evidence: projects.ts:275 'v2.0.0 released', 326 'v1.1.0 · in development', 374 and 427 'v0.1.1 released'; version is overwritten at 532 but status is not. Rendered at ProjectHero.astro:41 and [slug].astro:32. Discount Hunter summary at 188 also embeds 1.2.0 (historical, arguably fine).
Impact: a new GitHub release can produce a page whose version line and status line disagree.
Proposed fix: make status version-free (for example 'Stable release', 'In development') or derive it from version inside the mutation loop.

### F4 — portrait layout is inferred from three hardcoded slugs — Severity: Low

Evidence: projects.ts:537-538 regex lists only ironpulse, calcsuite and discounthunter. Consumers: AppCard.astro:28, ProjectHero.astro:62, ShotGrid.astro:6 and 21, index.astro:71 and 77. AndroidForge and the two Rust CLIs are desktop/CLI, so today the list happens to be correct, but the rule lives in code, not data.
Impact: adding a fourth portrait app or renaming an image folder silently produces wrong framing; a vector icon under one of those folders would be treated as portrait.
Proposed fix: add an explicit portrait flag on Shot or Project and test that instead, keeping the regex only as a fallback for legacy paths.

### F5 — the count of nine projects is duplicated across data, prose, layout and CI — Severity: Low

Evidence: nine records at 71-527; site.ts:4,6 hardcode nine; index.astro:23,42,97; FinalCta.astro:7; 404.astro:8; apps/index.astro:12,19,28-32; [slug].astro:50 says 'Eight more projects'; deploy.yml:59-63 lists nine expected pages and 77-82 asserts exactly nine cards; Orbit.astro:16 tiles 36 positions modulo projects.length, which yields exactly four appearances per project only because length is 9. Some places already use projects.length (apps/index.astro:14, [slug].astro:13).
Impact: adding or removing a project requires coordinated edits in many files and would fail the deploy cardinality check; the family-grid note becomes wrong.
Proposed fix: derive all counts from projects.length (including deploy.yml via a generated manifest or an at-least-nine check) and remove hardcoded nine/eight prose.

### F6 — star identity has two sources and first-visit freshness is intentionally stale — Severity: Low

Evidence: projects.ts:533 uses latestStars keyed by repositories.ts:2-10; StarCount.astro:8 strips https://github.com/ from project.repo. BaseLayout.astro:206-213 skips the live fetch on first visit when the build snapshot is available; deploy.yml:7-10 makes that snapshot up to a day old. BaseLayout.astro:141-142 also writes __cooldownUntil into the same localStorage object, which can flip firstVisit to false on a later visit even if no counts were ever cached.
Impact: build-time and browser counts can query different repos if data drifts, and first-time visitors see stale counts. This is documented as intentional in the code comments, so it is a risk rather than a functional defect.
Proposed fix: expose a canonical repo-of(slug) helper and use it in StarCount; if freshness matters, remove or narrow the first-visit early return and keep cooldown state under a separate localStorage key.

### F7 — Repro Anything hero and only shot point at the identical asset — Severity: Low

Evidence: projects.ts:441 and 446 both use /img/repro-anything/demo.webp, described respectively as an animated demo (443) and a still (446). [slug].astro renders the hero through ProjectHero.astro:64 and the shot through ShotGrid.astro:23 on the same page.
Impact: the same file path must be edited in two places; if they diverge the animated-demo/still story breaks. Mild duplication and an extra image reference (browser cache mitigates the network cost).
Proposed fix: define a local constant for /img/repro-anything/demo.webp and reuse it in both fields, or create genuinely separate assets for the animation and the still.

### F8 — bySlug throws on unknown slug but otherProjects silently returns everything — Severity: Low

Evidence: projects.ts:540-544 throws a clear error; line 546 filters with !== and therefore returns all nine for a slug that matches nothing. The only current caller is [slug].astro:17 with a slug from getStaticPaths, so there is no live failure.
Impact: a future caller passing unvalidated input would render the full catalogue where an empty list or 404 was expected; uneven error handling is easy to miss.
Proposed fix: have otherProjects call bySlug(slug) first so both helpers fail fast, or document the permissive behavior explicitly.

### F9 — TerminalPanel image fallback is unreachable with the current data — Severity: Low (dead code / misleading contract)

Evidence: TerminalPanel.astro:5 derives useTerminal from project.terminal?.length and line 15 asserts project.terminal! when true; the else branch at 17-24 renders project.hero as genuine captured output. The only place TerminalPanel is instantiated is ProjectHero.astro:83-85, reached only when project.shots.length is 0 (line 56). The only zero-shot project is Polymath (projects.ts:497), and it has a terminal array (515-524).
Impact: the fallback can never render today. If a future project omits both shots and terminal, its icon (as with Polymath's hero at 493) could be labelled genuine captured output.
Proposed fix: remove the fallback branch, or make the hero-versus-terminal decision an explicit data field instead of inferring it from shots.length.

### What no bug was found in (evidence)

- All nine slugs in projects.ts (73,123,175,224,271,322,370,423,475) match the nine keys of repositories.ts:3-11 exactly, so neither build-time map has a missing or extra entry.
- All nine records satisfy the required Project fields; TypeScript is checked in the build pipeline (package.json build = astro check && astro build; deploy.yml:40-43).
- All download URLs in 414-420 and 467-472 are well-formed GitHub release URLs pinned to v0.1.1, and each set includes a checksum asset.
- The three licence classes are internally consistent with their licence strings and URLs, including the intentional Decouple Anything exception.
- shot() and feature() produce exactly the declared shapes; no record uses an undeclared property.
- isPortraitShot, bySlug and otherProjects are pure with respect to the projects array; only the explicit mutation loop at 529-534 changes data, and it changes only version and stars.

## 11. How to re-verify

- Read src/data/projects.ts lines 1-546 with a line-numbered reader; compare the interface at 32-66 with this document.
- Grep src/ for data/projects, project.accent, isPortraitShot, bySlug, otherProjects and downloads to confirm the consumption map.
- Compare src/data/repositories.ts with the slug list above whenever a project is added or renamed.
- Re-run npm run build (astro check && astro build) and check deploy.yml:59-83 cardinality assertions if the number of records changes.