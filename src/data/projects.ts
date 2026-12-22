/**
 * Single source of truth for the twelve projects on the portfolio.
 *
 * Descriptions are grounded in each repository's README, changelog, release
 * notes, documentation and genuine screenshots. Versions are refreshed from
 * GitHub releases at build time; the literal `version` values below are the
 * offline fallbacks.
 */

import { latestReleases } from './latest-releases';
import { latestStars } from './latest-stars';

export type ProjectKind = 'app' | 'desktop' | 'cli' | 'harness';

export interface Shot {
  src: string;
  alt: string;
  caption: string;
}

export interface Feature {
  title: string;
  body: string;
}

export interface Headline {
  before: string;
  accent: string;
  after: string;
}

export interface Project {
  slug: string;
  index: string;
  name: string;
  category: string;
  status: string;
  kind: ProjectKind;
  tagline: string;
  headline: Headline;
  summary: string;
  accent: string;
  accentInk: string;
  icon: string;
  hero: Shot;
  shots: Shot[];
  features: Feature[];
  platforms: string;
  /** Verified licence facts, checked against LICENSE files and package metadata. */
  license: string;
  licenseClass: 'Open source' | 'Source available' | 'No license specified';
  licenseUrl: string;
  /** Verified prebuilt release assets, where the project publishes binaries. */
  downloads?: { label: string; url: string }[];
  /** Build-time GitHub star snapshot; null when the API could not be reached. */
  stars?: number | null;
  /** Fallback public version; replaced by the latest GitHub release when available. */
  version: string;
  repo: string;
  issues: string;
  releases: string;
  docs: string;
  /** Live project website (juggybob.github.io/<Repo>/), where published. */
  website?: string;
  crate?: string;
  terminal?: string[];
  note?: string;
}

const shot = (src: string, alt: string, caption: string): Shot => ({ src, alt, caption });
const feature = (title: string, body: string): Feature => ({ title, body });

export const projects: Project[] = [
  {
    slug: 'ironpulse',
    index: '01',
    name: 'IronPulse',
    category: 'Android · Workout logging',
    status: 'Actively maintained',
    kind: 'app',
    tagline: 'Offline workout logging that keeps every number.',
    headline: {
      before: 'Train with ',
      accent: 'numbers',
      after: ' you can trust.',
    },
    summary:
      'A full workout logger for strength training and calisthenics. Log quick sessions or follow planned routines, use supersets, drop sets and warm-ups, then study months of progress. It works offline, needs no account and ships with 1,334 exercises, local backups and an optional bring-your-own-provider AI coach.',
    accent: '#5fe08c',
    accentInk: '#04140a',
    icon: '/img/ironpulse/icon.png',
    hero: shot(
      '/img/ironpulse/home.webp',
      'IronPulse home dashboard with today’s workout, weekly plan and activity heat map.',
      'Home · Today, week strip and progress cards'
    ),
    shots: [
      shot('/img/ironpulse/plan.webp', 'IronPulse routine and schedule planning screen.', 'Plan · reusable routines and weekly schedules'),
      shot('/img/ironpulse/workout.webp', 'An active IronPulse workout with supersets and per-set effort.', 'Workout · supersets, warm-ups and RIR/RPE'),
      shot('/img/ironpulse/history.webp', 'IronPulse workout history with filters.', 'History · full-screen filtering by date and exercise'),
      shot('/img/ironpulse/progress.webp', 'IronPulse progress analytics with charts.', 'Progress · analytics and estimated one-rep max'),
      shot('/img/ironpulse/appearance.webp', 'IronPulse appearance settings.', 'Appearance · themes, accents, fonts and layouts'),
      shot('/img/ironpulse/export.webp', 'IronPulse export format sheet.', 'Data · portable ZIP exports and local backups'),
      shot('/img/ironpulse/superset.webp', 'IronPulse routine editor with a superset.', 'Editor · ordered routines with set defaults'),
    ],
    features: [
      feature('Workout logging', 'Quick workouts and routine sessions with per-set reps, weight, time, duration and effort. Supersets, drop sets, warm-ups and a rest timer are first-class.'),
      feature('Routines and schedules', 'Build reusable routines with set defaults, then arrange a named seven-day schedule that drives the Today card, adherence streak and widgets.'),
      feature('Progress and history', 'A twelve-month activity heat map, body-weight timeline, exercise progression and a filterable full-screen workout history.'),
      feature('Optional AI coach', 'A bring-your-own-provider chat with bounded tools, a routine generator and an AI parser. Access to workout data is off by default and proposals need approval.'),
      feature('Made to fit you', 'Four themes, eight accents plus custom colours, eleven bundled fonts, large-text layouts, eight languages, reorderable widgets and launcher icons.'),
      feature('Your data stays yours', 'Portable .ironpulse ZIP exports with checksums, automatic backups to a folder you choose, and an update checker that verifies what it downloads.'),
    ],
    platforms: 'Android 7.1+ · portrait',
    license: 'PolyForm Noncommercial 1.0.0 (CC BY-NC-SA 4.0 for files at or before v3.0.0)',
    licenseClass: 'Source available',
    licenseUrl: 'https://github.com/JuggyBob/IronPulse/blob/main/LICENSE',
    version: '5.2.0',
    repo: 'https://github.com/JuggyBob/IronPulse',
    issues: 'https://github.com/JuggyBob/IronPulse/issues',
    releases: 'https://github.com/JuggyBob/IronPulse/releases/latest',
    docs: 'https://github.com/JuggyBob/IronPulse/tree/main/docs',
    website: 'https://juggybob.github.io/IronPulse/',
  },
  {
    slug: 'calcsuite',
    index: '02',
    name: 'Calculator Suite',
    category: 'Android · Mathematics toolkit',
    status: 'Actively maintained',
    kind: 'app',
    tagline: 'Sixty-six calculators in one offline app.',
    headline: {
      before: 'All the maths you need, ',
      accent: 'offline',
      after: '.',
    },
    summary:
      'A calculator app built around sixty-six tools in nine categories. Alongside the everyday keypad are a scientific calculator with a full fx layer, a calculus workbench with function graphing, an electrical circuit editor, and an AI problem solver you connect to your own provider. Explanations are written out step by step.',
    accent: '#2fd39a',
    accentInk: '#022018',
    icon: '/img/calcsuite/icon.png',
    hero: shot(
      '/img/calcsuite/calculator.webp',
      'Calculator Suite keypad in the dark Amoled theme.',
      'Calculator · keypad, memory and history'
    ),
    shots: [
      shot('/img/calcsuite/scientific.webp', 'Calculator Suite scientific calculator with the fx layer open.', 'Scientific · 2nd functions, answers and memory'),
      shot('/img/calcsuite/graphing.webp', 'Calculator Suite function graphing screen.', 'Calculus · function graphing with derivatives and area'),
      shot('/img/calcsuite/tools.webp', 'Calculator Suite tools page with nine categories.', 'Tools · searchable categories and the AI solver'),
      shot('/img/calcsuite/preferences.webp', 'Calculator Suite preferences screen.', 'Preferences · language, font, themes and accent'),
      shot('/img/calcsuite/circuits.webp', 'Calculator Suite full-screen electrical circuit editor.', 'Circuits · a rebuilt editor with a part shelf'),
      shot('/img/calcsuite/explanations.webp', 'Calculator Suite shared explanation accordion.', 'Explanations · definition through verification'),
      shot('/img/calcsuite/converters.webp', 'Calculator Suite converters category list.', 'Converters · twenty-three unit conversions'),
      shot('/img/calcsuite/accent.webp', 'Calculator Suite custom accent picker.', 'Appearance · custom colour selection'),
    ],
    features: [
      feature('Sixty-six tools', 'Algebra, geometry, converters, finance, health, date and time, calculus, advanced mathematics and other utilities, all searchable from one Tools page.'),
      feature('Scientific and calculus', 'A dedicated scientific keypad with an fx layer, plus derivatives, integrals, limits, series, differential equations and function graphing.'),
      feature('Electrical circuits', 'Draw circuits on a full-screen grid, save named presets and use eleven electrical calculators backed by a modified nodal analysis solver.'),
      feature('AI problem solver', 'An optional feature that uses a provider you configure yourself. It lives on the Tools page and keeps its setup separate from calculations.'),
      feature('Worked explanations', 'One accordion explains the definition, formula, conditions, method, step-by-step work, interpretation, verification and limitations.'),
      feature('Personalised and private', 'Seven languages, sixty-three fonts, four themes, custom accents, local history and no account, advertising or tracking.'),
    ],
    platforms: 'Android 8.0+ · portrait',
    license: 'PolyForm Noncommercial 1.0.0',
    licenseClass: 'Source available',
    licenseUrl: 'https://github.com/JuggyBob/CalculatorSuiteAndroid/blob/main/LICENSE',
    version: '4.0.1',
    repo: 'https://github.com/JuggyBob/CalculatorSuiteAndroid',
    issues: 'https://github.com/JuggyBob/CalculatorSuiteAndroid/issues',
    releases: 'https://github.com/JuggyBob/CalculatorSuiteAndroid/releases/latest',
    docs: 'https://github.com/JuggyBob/CalculatorSuiteAndroid/tree/main/docs',
    website: 'https://juggybob.github.io/CalculatorSuiteAndroid/',
    note: 'The optional AI solver, currency rates and update check are the only network-aware features; all calculators work offline.',
  },
  {
    slug: 'discount-hunter',
    index: '03',
    name: 'Discount Hunter',
    category: 'Android · Game deals',
    status: 'Actively maintained',
    kind: 'app',
    tagline: 'Every Steam, GOG and Epic discount in one feed.',
    headline: {
      before: 'One feed for ',
      accent: 'every',
      after: ' storefront.',
    },
    summary:
      'Discount Hunter merges daily discounts from Steam, GOG and the Epic Games Store into a single Android feed. Search across stores, compare prices in the currency each store actually quoted, save games to a local wishlist and get notified when they go on sale or become free. Detail pages pair side-by-side store prices with swipeable trailers, screenshots and PC specs.',
    accent: '#b490ff',
    accentInk: '#120626',
    icon: '/img/discounthunter/icon.png',
    hero: shot(
      '/img/discounthunter/deals-v2.webp',
      'Discount Hunter deals feed with a date calendar strip, store chips, sort menu and in-feed title search showing 1,131 deals.',
      'Deals · three stores, one daily calendar feed'
    ),
    shots: [
      shot('/img/discounthunter/wishlist-v2.webp', 'Discount Hunter wishlist with saved games persisted locally, cross-store pricing and bulk undoable clear.', 'Wishlist · saved locally, undoable clear'),
      shot('/img/discounthunter/search-v2.webp', 'Discount Hunter progressive live cross-store search ranked by relevance with wishlisted deals pinned.', 'Search · relevance-ranked across stores'),
      shot('/img/discounthunter/detail-v2.webp', 'Discount Hunter game detail page with swipeable trailer, screenshots, price comparison table and PC specs.', 'Detail · trailers, screenshots and store prices'),
      shot('/img/discounthunter/appearance-v2.webp', 'Discount Hunter appearance settings with system, light, dark and AMOLED themes, accent presets and bundled fonts.', 'Appearance · themes, accents and fifteen fonts'),
      shot('/img/discounthunter/settings-v2.webp', 'Discount Hunter settings sections for appearance, user preferences, diagnostics, about and support.', 'Settings · preferences and diagnostics'),
      shot('/img/discounthunter/detail-dark-v2.webp', 'Discount Hunter game details page in dark theme.', 'Detail · dark theme'),
      shot('/img/discounthunter/detail-amoled-v2.webp', 'Discount Hunter game details page in AMOLED true-black theme.', 'Detail · AMOLED true-black theme'),
    ],
    features: [
      feature('One daily feed', 'Discounts from three storefronts are merged and sorted, with free games floated to the top and a seven-day strip of past snapshots and upcoming Epic giveaways.'),
      feature('Search and compare', 'Progressive live search ranks results by title relevance with wishlisted deals pinned. Every detail page pairs side-by-side store prices in each store’s quoted currency with swipeable trailers, screenshots and PC specs.'),
      feature('Wishlist and alerts', 'Save games to a local Room-backed wishlist with cross-store pricing and undoable bulk clear, and get a notification when they go on sale or become free. Background checks are Doze-aware and reboot-safe.'),
      feature('Prices without guesses', 'The app infers your region, shows the store currency as quoted and reads Price unavailable when no price exists. It does not convert or relabel prices.'),
      feature('Appearance controls', 'Light, dark and true-black AMOLED themes, fifteen bundled fonts, preset accents and a custom colour picker.'),
      feature('Private by default', 'No account, analytics, advertising or API keys. The store feed is the app’s core online feature; the cache stays on the device.'),
    ],
    platforms: 'Android 7.0+ · portrait',
    license: 'Apache License 2.0',
    licenseClass: 'Open source',
    licenseUrl: 'https://github.com/JuggyBob/DiscountHunterAndroid/blob/main/LICENSE',
    version: '2.0.1',
    repo: 'https://github.com/JuggyBob/DiscountHunterAndroid',
    issues: 'https://github.com/JuggyBob/DiscountHunterAndroid/issues',
    releases: 'https://github.com/JuggyBob/DiscountHunterAndroid/releases/latest',
    docs: 'https://github.com/JuggyBob/DiscountHunterAndroid/blob/main/README.md',
    website: 'https://juggybob.github.io/DiscountHunterAndroid/',
  },
  {
    slug: 'codescope',
    index: '04',
    name: 'CodeScope',
    category: 'Windows · Code analysis',
    status: 'Stable release',
    kind: 'desktop',
    tagline: 'A native Windows front end for the scc engine.',
    headline: {
      before: 'Measure a codebase without a ',
      accent: 'terminal',
      after: '.',
    },
    summary:
      'CodeScope bundles a pinned, frozen copy of the scc code-analysis engine and gives it a native Windows interface. Pick a folder, choose which report sections to include, read the dashboard or export a self-contained HTML infographic, and revisit earlier runs. It never makes a network request and never writes into the folder it analyses.',
    accent: '#3ad7de',
    accentInk: '#02201f',
    icon: '/img/codescope/icon.png',
    hero: shot(
      '/img/codescope/report.webp',
      'The CodeScope in-app report dashboard on Windows.',
      'Report · overview metrics and language breakdown'
    ),
    shots: [
      shot('/img/codescope/setup.webp', 'The CodeScope analysis setup screen.', 'Setup · folder selection and report switches'),
      shot('/img/codescope/report-doc.webp', 'A complete CodeScope HTML report.', 'Export · self-contained HTML report'),
      shot('/img/codescope/config-doc.webp', 'The CodeScope configuration view.', 'Configuration · section switches and options'),
    ],
    features: [
      feature('Native setup', 'Browse with the Windows folder picker. CodeScope validates the folder and tells you whether it lives inside a Git repository.'),
      feature('Readable report', 'Metric cards, language breakdown, hotspots, coupling, authors, bus factor, timelines and a searchable per-file table.'),
      feature('Every switch matters', 'Each optional report section has a real switch. Turning one off omits it from both the dashboard and the HTML export.'),
      feature('Shareable export', 'Produce one self-contained HTML infographic, written wherever you choose, with no external assets.'),
      feature('Run history', 'The last thirty analyses can be reopened without re-running the engine.'),
      feature('Frozen and offline', 'scc 4.1.0 is pinned at a recorded commit with per-file hashes. No NuGet packages, no network calls and no writes to the analysed folder.'),
    ],
    platforms: 'Windows 10 1809+ / 11 · x64',
    license: 'MIT License',
    licenseClass: 'Open source',
    licenseUrl: 'https://github.com/JuggyBob/CodeScope/blob/main/LICENSE',
    version: '1.0.0',
    repo: 'https://github.com/JuggyBob/CodeScope',
    issues: 'https://github.com/JuggyBob/CodeScope/issues',
    releases: 'https://github.com/JuggyBob/CodeScope/releases/latest',
    docs: 'https://github.com/JuggyBob/CodeScope/blob/main/README.md',
    website: 'https://juggybob.github.io/CodeScope/',
    note: 'Portable build about 11 MB; installer about 65 MB; self-contained package about 68 MB.',
  },
  {
    slug: 'pixelforge',
    index: '05',
    name: 'PixelForge',
    category: 'Windows · Media studio',
    status: 'v2.0.0 released',
    kind: 'desktop',
    tagline: 'A complete local media-processing studio.',
    headline: {
      before: 'One ',
      accent: 'studio',
      after: ' for every media job.',
    },
    summary:
      'PixelForge is a local Windows media studio, far more than a file converter. It converts images, audio, video, documents, ebooks and archives; normalises loudness; upscales images and video with AI models; runs OCR into editable documents; and chains work into visual pipelines, watch folders and a verified queue. Everything runs on-device.',
    accent: '#8b5cf6',
    accentInk: '#312e81',
    icon: '/img/pixelforge/icon.png',
    hero: shot(
      '/img/pixelforge/home.webp',
      'The PixelForge studio dashboard on Windows.',
      'Studio · converter, tools, upscalers and queue'
    ),
    shots: [
      shot('/img/pixelforge/media-tools.webp', 'PixelForge audio tools with loudness normalisation.', 'Media tools · LUFS loudness and denoising'),
      shot('/img/pixelforge/ai-upscaling.webp', 'PixelForge AI image upscaling screen.', 'AI upscaling · Real-ESRGAN, Waifu2x and more'),
      shot('/img/pixelforge/video-upscaler.webp', 'PixelForge video super-resolution screen.', 'Video · super-resolution and frame interpolation'),
      shot('/img/pixelforge/image-converter.webp', 'PixelForge image converter.', 'Conversion · images, ebooks and archives'),
      shot('/img/pixelforge/pipelines.webp', 'PixelForge visual pipelines.', 'Pipelines · repeatable processing chains'),
      shot('/img/pixelforge/ocr.webp', 'PixelForge OCR document tool.', 'OCR · editable DOCX and PDF output'),
      shot('/img/pixelforge/queue.webp', 'PixelForge processing queue.', 'Queue · verified jobs and history'),
    ],
    features: [
      feature('Broad conversion', 'Images, audio, video, documents, ebooks and archives with runtime capability probing rather than a hard-coded format list.'),
      feature('Image upscaling', 'Traditional resamplers plus Real-ESRGAN, Waifu2x, Real-CUGAN, SwinIR, SPAN, SCUNet and NAFNet, with tiling and before/after comparison.'),
      feature('Video super-resolution', 'Streaming frame-by-frame super-resolution with ONNX models and RIFE 4.25 interpolation, producing verified MP4/H.264 output.'),
      feature('Audio and image tools', 'EBU R128 loudness normalisation, RNNoise speech denoising, silence removal, image optimisation, batch edits and background removal.'),
      feature('OCR documents', 'PP-OCRv6 models in a review step that writes column-aware DOCX or PDF output.'),
      feature('Pipelines and privacy', 'Visual pipelines, watch folders, a verified queue and searchable history. No account, upload or cloud service is required.'),
    ],
    platforms: 'Windows 10/11 · x64',
    license: 'Apache License 2.0',
    licenseClass: 'Open source',
    licenseUrl: 'https://github.com/JuggyBob/PixelForge/blob/main/LICENSE',
    version: '2.0.0',
    repo: 'https://github.com/JuggyBob/PixelForge',
    issues: 'https://github.com/JuggyBob/PixelForge/issues',
    releases: 'https://github.com/JuggyBob/PixelForge/releases/latest',
    docs: 'https://github.com/JuggyBob/PixelForge/tree/main/docs',
    website: 'https://juggybob.github.io/PixelForge/',
    note: 'Windows x64 only. Optional AI model downloads are large; u2netp and RNNoise are bundled.',
  },
  {
    slug: 'androidforge',
    index: '06',
    name: 'AndroidForge',
    category: 'Rust · Agent tooling',
    status: 'v1.1.0 · in development',
    kind: 'cli',
    tagline: 'Android automation built for coding agents.',
    headline: {
      before: 'Let agents drive Android ',
      accent: 'reliably',
      after: '.',
    },
    summary:
      'A native Rust CLI and stdio MCP server that gives coding agents structured, bounded ways to work with Android devices and emulators. Sessions have explicit ownership so two agents cannot fight over a device, workflows are project-aware, and failed UI steps collect evidence automatically. An optional native desktop companion shows sessions, ownership and triage, but the CLI works on its own.',
    accent: '#22c55e',
    accentInk: '#052e16',
    icon: '/img/androidforge/icon.png',
    hero: shot(
      '/img/androidforge/tool-database.webp',
      'The AndroidForge desktop companion tool database.',
      'Desktop companion · searchable tool database'
    ),
    shots: [
      shot('/img/androidforge/ownership.webp', 'The AndroidForge ownership dashboard.', 'Ownership · sessions, leases and device owners'),
      shot('/img/androidforge/triage.webp', 'The AndroidForge failure triage screen.', 'Triage · deterministic diagnosis and evidence'),
      shot('/img/androidforge/overview.webp', 'The AndroidForge overview dashboard.', 'Overview · environment and project state'),
      shot('/img/androidforge/setup.webp', 'The AndroidForge setup screen.', 'Setup · validating the local toolchain'),
    ],
    features: [
      feature('Agent-first contracts', 'JSON on stdout, diagnostics on stderr, stable error codes, bounded argv execution, timeouts and a typed envelope agents can parse.'),
      feature('Sessions and ownership', 'Per-device locks, recorded owners, heartbeats and safe release. ensure reuses compatible sessions and never steals another owner’s device.'),
      feature('Project-aware workflows', 'A .androidforge/project.toml declares packages, certificates, fixtures and conformance checks. The Rust core contains no app names.'),
      feature('Structured interaction', 'Accessibility-based selectors and stable element references, semantic actions, observation diffs and explicit postconditions, not fixed coordinates.'),
      feature('Evidence and triage', 'Screenshots, hierarchies, logcat and process state on failure, with deterministic fingerprints and reports that refuse to guess.'),
      feature('Companion, not dependency', 'An egui desktop app shows context, devices, sessions, runs, triage and maintenance. It talks to the CLI through JSON and can be left closed.'),
    ],
    platforms: 'Windows · CLI + optional desktop',
    license: 'MIT License',
    licenseClass: 'Open source',
    licenseUrl: 'https://github.com/JuggyBob/AndroidForge/blob/main/LICENSE',
    version: '1.1.0',
    repo: 'https://github.com/JuggyBob/AndroidForge',
    issues: 'https://github.com/JuggyBob/AndroidForge/issues',
    releases: 'https://github.com/JuggyBob/AndroidForge/releases/latest',
    docs: 'https://github.com/JuggyBob/AndroidForge/blob/main/README.md',
    website: 'https://juggybob.github.io/AndroidForge/',
    note: 'Verified on physical devices running custom ROMs as well as emulators. Several issues remain open in the repository.',
  },
  {
    slug: 'decouple-anything',
    index: '07',
    name: 'Decouple Anything',
    category: 'Rust · CLI + MCP',
    status: 'v0.1.1 released',
    kind: 'cli',
    tagline: 'Decompose a monolith with proofs.',
    headline: {
      before: 'Modularise with parity and performance ',
      accent: 'proofs',
      after: '.',
    },
    summary:
      'A local-first Rust CLI and stdio MCP server for taking a monolith apart safely. It builds a coupling graph, scores seams, plans staged changes, records parity cases and holdouts, benchmarks baseline against candidate, and only then evaluates a fail-closed gate. Every step can be undone byte-for-byte.',
    accent: '#2d81ff',
    accentInk: '#1659c4',
    icon: '/img/decouple-anything/icon.png',
    hero: shot(
      '/img/decouple-anything/demo.svg',
      'A terminal capture of Decouple Anything help and status output.',
      'CLI · real captured help and status output'
    ),
    shots: [
      shot('/img/decouple-anything/terminal.webp', 'A Decouple Anything terminal session.', 'Workflow · analyse, plan, parity, gate'),
    ],
    features: [
      feature('Coupling graph', 'Tree-sitter based analysis of JavaScript, TypeScript, TSX and Python source builds a graph of how modules depend on each other.'),
      feature('Seam planning', 'Candidate seams are scored and ordered, then turned into a staged plan with previews and atomic apply receipts.'),
      feature('Parity proofs', 'Recorded cases and sealed holdouts verify behaviour, with mutation checks, SHA-256 locks and honest unverified counts.'),
      feature('Performance proofs', 'Baseline records and candidate measurements are compared with bootstrap and corrected statistics.'),
      feature('Fail-closed gate', 'A single gate maps parity and performance verdicts to disjoint exit codes. Nothing is marked passed without evidence.'),
      feature('Byte-exact undo', 'Every applied step has a receipt. Undo restores the previous bytes and a global promotion lock keeps changes ordered.'),
    ],
    platforms: 'Windows / Linux · CLI + stdio MCP',
    license: 'MIT declared in package metadata; no LICENSE file in the repository',
    licenseClass: 'No license specified',
    licenseUrl: 'https://github.com/JuggyBob/decouple-anything/blob/main/Cargo.toml',
    version: '0.1.1',
    repo: 'https://github.com/JuggyBob/decouple-anything',
    issues: 'https://github.com/JuggyBob/decouple-anything/issues',
    releases: 'https://github.com/JuggyBob/decouple-anything/releases/latest',
    docs: 'https://github.com/JuggyBob/decouple-anything/blob/main/README.md',
    website: 'https://juggybob.github.io/decouple-anything/',
    crate: 'https://crates.io/crates/decouple-anything',
    note: 'Version 0.1.1 is published on crates.io and as prebuilt binaries for macOS (Intel and Apple Silicon), Windows x64 and Linux x64. The repository declares MIT in package metadata but has no LICENSE file.',
    downloads: [
      { label: 'macOS Apple Silicon', url: 'https://github.com/JuggyBob/decouple-anything/releases/download/v0.1.1/decouple-anything-v0.1.1-aarch64-apple-darwin.tar.gz' },
      { label: 'macOS Intel', url: 'https://github.com/JuggyBob/decouple-anything/releases/download/v0.1.1/decouple-anything-v0.1.1-x86_64-apple-darwin.tar.gz' },
      { label: 'Windows x64', url: 'https://github.com/JuggyBob/decouple-anything/releases/download/v0.1.1/decouple-anything-v0.1.1-x86_64-pc-windows-msvc.tar.gz' },
      { label: 'Linux x64', url: 'https://github.com/JuggyBob/decouple-anything/releases/download/v0.1.1/decouple-anything-v0.1.1-x86_64-unknown-linux-gnu.tar.gz' },
      { label: 'SHA-256 checksums', url: 'https://github.com/JuggyBob/decouple-anything/releases/download/v0.1.1/SHA256SUMS' },
    ],
  },
  {
    slug: 'repro-anything',
    index: '08',
    name: 'Repro Anything',
    category: 'Rust · CLI + MCP',
    status: 'v0.1.1 released',
    kind: 'cli',
    tagline: 'From failure to minimal reproduction.',
    headline: {
      before: 'Reproduce bugs ',
      accent: 'before',
      after: ' you fix them.',
    },
    summary:
      'A local-first Rust CLI and stdio MCP server that turns an untrusted failure artifact into a bounded causal brief and a minimal reproduction. It ingests stacks, CI archives, Sentry events and agent transcripts with redaction and taint checks, shrinks the failing case deterministically and writes a re-checkable red-to-green proof record.',
    accent: '#e11d74',
    accentInk: '#500724',
    icon: '/img/repro-anything/icon.png',
    hero: shot(
      '/img/repro-anything/demo.webp',
      'A terminal capture of Repro Anything running detect, brief and verify.',
      'CLI · animated detect, brief and verify demo'
    ),
    shots: [
      shot('/img/repro-anything/demo.webp', 'A still from the Repro Anything terminal demo.', 'Terminal · a real CLI session'),
    ],
    features: [
      feature('Four ingest adapters', 'Text stacks, GitHub Actions ZIPs, Sentry event JSON and agent session JSONL, all treated as untrusted data.'),
      feature('Redaction and taint', 'Secrets are redacted before hashing or logging, injection patterns are scanned, and byte budgets keep briefs bounded.'),
      feature('Causal brief', 'Ranking across five causal dimensions produces a deterministic, token-budgeted brief with no hosted model involved.'),
      feature('Minimal reproduction', 'Bounded ddmin shrinking and an optional detached-worktree bisect plan reduce the failing case within explicit limits.'),
      feature('Red to green proof', 'A single conditions record drives three red and three green observations through a closed runner catalogue with cleared environments.'),
      feature('Honest verdicts', 'Results are frozen as REPRODUCED, NOT_REPRODUCED, INCONCLUSIVE, FIX_PROVEN and related states. The shipped harness currently reports INCONCLUSIVE.'),
    ],
    platforms: 'Windows / Linux · CLI + stdio MCP',
    license: 'MIT License',
    licenseClass: 'Open source',
    licenseUrl: 'https://github.com/JuggyBob/repro-anything/blob/main/LICENSE',
    version: '0.1.1',
    repo: 'https://github.com/JuggyBob/repro-anything',
    issues: 'https://github.com/JuggyBob/repro-anything/issues',
    releases: 'https://github.com/JuggyBob/repro-anything/releases/latest',
    docs: 'https://docs.rs/repro-anything/0.1.1/repro_anything/',
    website: 'https://juggybob.github.io/repro-anything/',
    crate: 'https://crates.io/crates/repro-anything',
    note: 'Version 0.1.1 is published on crates.io and as prebuilt binaries for macOS Apple Silicon, Windows x64 and Linux x64. The visual demo is a real terminal capture.',
    downloads: [
      { label: 'macOS Apple Silicon', url: 'https://github.com/JuggyBob/repro-anything/releases/download/v0.1.1/repro-anything-aarch64-apple-darwin.tar.gz' },
      { label: 'Windows x64', url: 'https://github.com/JuggyBob/repro-anything/releases/download/v0.1.1/repro-anything-x86_64-pc-windows-msvc.zip' },
      { label: 'Linux x64', url: 'https://github.com/JuggyBob/repro-anything/releases/download/v0.1.1/repro-anything-x86_64-unknown-linux-gnu.tar.gz' },
      { label: 'SHA-256 checksums', url: 'https://github.com/JuggyBob/repro-anything/releases/download/v0.1.1/SHA256SUMS.all' },
    ],
  },
  {
    slug: 'polymath',
    index: '09',
    name: 'Polymath',
    category: 'Python · Agent evaluation',
    status: 'Unofficial harness',
    kind: 'harness',
    tagline: 'A local checkup for coding agents and models.',
    headline: {
      before: 'Test an agent across knowledge and ',
      accent: 'repair',
      after: '.',
    },
    summary:
      'Polymath is an original evaluation harness for locally running, OpenAI-compatible model servers, designed and maintained by Ivan with AI-assisted workflows used as tools for implementation. It submits questions, collects and scores answers, and drives code-repair fixtures in four languages with hidden tests. Its items are written in the style of well-known benchmarks, not taken from them, and results are explicitly single-machine observations rather than official scores.',
    accent: '#f59e0b',
    accentInk: '#451a03',
    icon: '/img/polymath/icon.png',
    hero: shot(
      '/img/polymath/icon.png',
      'Polymath typographic icon.',
      'No graphical interface · a command-line harness'
    ),
    shots: [],
    features: [
      feature('Knowledge and research', 'Open-ended and closed-book questions across science, biology, history, engineering and computing, with exact, letter and rubric scoring.'),
      feature('Math and traps', 'AIME-style integer questions and trap items that check whether a familiar answer is adopted rather than merely discussed.'),
      feature('Code repair fixtures', 'Agentic repair tasks in Python, C++, JavaScript and Rust with visible examples and hidden tests injected only at grading time.'),
      feature('BrowseComp-style tasks', 'Optional research questions for agents with web search tools, kept separate from the default suite.'),
      feature('Reports you can inspect', 'Per-category tables, JSON result files and one Markdown file per question containing the prompt, answer, reasoning and timings.'),
      feature('No official claims', 'Items are written in the style of known benchmarks, are not affiliated with them and scores are never presented as official results.'),
    ],
    platforms: 'Python · local model server',
    license: 'Apache License 2.0',
    licenseClass: 'Open source',
    licenseUrl: 'https://github.com/JuggyBob/polymath/blob/main/LICENSE',
    version: 'unversioned',
    repo: 'https://github.com/JuggyBob/polymath',
    issues: 'https://github.com/JuggyBob/polymath/issues',
    releases: 'https://github.com/JuggyBob/polymath/releases',
    docs: 'https://github.com/JuggyBob/polymath/blob/main/README.md',
    website: 'https://juggybob.github.io/polymath/',
    terminal: [
      '# start any OpenAI-compatible local server',
      'llama-server -m model.gguf -c 32768 --port 8080',
      '',
      '# run a suite against it, with a label for the report',
      'python <qa-runner> --port 8080 --label local-check',
      '',
      '# repair fixtures are graded by their language scorer',
      '# hidden tests are added only when grading',
    ],
    note: 'No releases, no graphical UI and no crates.io package. The project does not yet use semantic versioning.',
  },
  {
    slug: 'somnia',
    index: '10',
    name: 'Somnia',
    category: 'Android · Sleep sound mixer',
    status: 'v1.1.0 released',
    kind: 'app',
    tagline: 'Offline sleep sounds, mixed by you.',
    headline: {
      before: 'Make your own ',
      accent: 'sleep soundscape',
      after: ' — offline.',
    },
    summary:
      'Somnia is an offline Android sound mixer for sleep, focus and relaxation, designed and maintained by Ivan with AI-assisted workflows used as tools for implementation. It synthesizes 36 sounds across six categories locally, layers in stereo binaural tones and audio from the device, and fades the mix out on a sleep or focus timer — no account, no tracking, in ten languages.',
    accent: '#8b9dff',
    accentInk: '#10131c',
    icon: '/img/somnia/icon.png',
    hero: shot(
      '/img/somnia/presets-110.webp',
      'Somnia presets screen listing built-in mixes such as Midnight Rain and Ocean Dusk with Sleep, Study, Relax and General tags.',
      'Presets · built-in mixes for sleep and focus'
    ),
    shots: [
      shot('/img/somnia/add-sound-110.webp', 'Somnia Add Sound screen with sound search and six categories: colour noises, nature and weather, cozy home and travel, meditative harmonics, binaural tones and device audio.', 'Add sound · noises, nature, tones and your files'),
      shot('/img/somnia/binaural-beats-110.webp', 'Somnia binaural beats screen with four built-in presets and a frequency-difference slider.', 'Binaural beats · stereo tones for headphones'),
      shot('/img/somnia/sleep-timer-110.webp', 'Somnia sleep timer sheet with 15 to 90 minute presets over the Mix screen.', 'Sleep timer · fade-out when the mix ends'),
      shot('/img/somnia/appearance-110.webp', 'Somnia appearance settings showing language, theme, accent colour, font and animation choices.', 'Appearance · ten languages, themes and fonts'),
      shot('/img/somnia/mix-110.webp', 'Somnia Mix home screen in its empty state with Add sound and Surprise me actions.', 'Mix · layer sounds until the room feels right'),
    ],
    features: [
      feature('Procedural sound mixer', 'Thirty-six synthesized sounds in six categories: seven colour noises, fourteen nature and weather soundscapes, ten cozy home and travel ambiences, meditative harmonics, binaural tones and audio from your device, each with volume and shaping controls. Sounds are generated on the device; no audio files are streamed.'),
      feature('Binaural tones', 'Stereo left and right sine tones from 40 to 600 Hz with beat differences from 0.5 to 40 Hz. Four built-in presets at 2.5, 5.5, 10 and 14 Hz plus your own savable ones. Headphones required, as stated in the app.'),
      feature('Your own audio', 'Browse music already on the device or pick a single file with the system document picker, then layer it under the synthesized sounds.'),
      feature('Mixing presets', 'Five built-in full mixes — Midnight Rain, Ocean Dusk, Warm Hearth, Calm Binaural Drift and Quiet Focus — plus separate user presets for whole mixes and binaural tones, with tags, pinning and JSON backup sharing, stored locally.'),
      feature('Sleep timer', 'Sleep countdowns from 15 to 90 minutes or your own minutes, a Pomodoro focus timer with breaks, and guided breathing, all with a smooth fade-out, media-session controls and pause when headphones disconnect.'),
      feature('Private and personal', 'No account, analytics or tracking. Playback works fully offline in ten languages plus system default, with fifteen bundled offline fonts, dark and AMOLED themes, and custom accents.'),
    ],
    platforms: 'Android 7.0+ · portrait',
    license: 'MIT License',
    licenseClass: 'Open source',
    licenseUrl: 'https://github.com/JuggyBob/Somnia/blob/main/LICENSE',
    version: '1.1.0',
    repo: 'https://github.com/JuggyBob/Somnia',
    issues: 'https://github.com/JuggyBob/Somnia/issues',
    releases: 'https://github.com/JuggyBob/Somnia/releases/latest',
    docs: 'https://github.com/JuggyBob/Somnia/blob/main/ARCHITECTURE.md',
    website: 'https://juggybob.github.io/Somnia/',
    note: 'Offline playback with no account or tracking; the only network call is the GitHub release update check.',
  },
  {
    slug: 'voltlab',
    index: '11',
    name: 'VoltLab',
    category: 'Android · Electronics laboratory',
    status: 'v1.0.0 released',
    kind: 'app',
    tagline: 'A complete electronics laboratory in your pocket.',
    headline: {
      before: 'Every circuit, simulated ',
      accent: 'live',
      after: '.',
    },
    summary:
      'VoltLab turns an Android phone into an electronics laboratory, designed and maintained by Ivan with AI-assisted workflows used as tools for implementation. Sketch IEC symbols or realistic packages on a touch grid, solve them with a native Modified Nodal Analysis engine — DC operating point, transient and AC sweep — then probe the results with virtual oscilloscopes, meters and analyzers. A 114-part library with offline formula cards sits beside 50 guided lessons, 24 troubleshooting challenges and 18 demo circuits, in eight languages.',
    accent: '#00b4d8',
    accentInk: '#03222c',
    icon: '/img/voltlab/icon.png',
    hero: shot(
      '/img/voltlab/oscilloscope.webp',
      'VoltLab digital oscilloscope showing cyan channel 1 and amber channel 2 waveforms with timebase and trigger controls.',
      'Oscilloscope · dual traces, trigger and measurements'
    ),
    shots: [
      shot('/img/voltlab/workbench.webp', 'VoltLab workbench with saved circuits, recent workspaces and New Circuit and Import actions.', 'Workbench · saved circuits and starter templates'),
      shot('/img/voltlab/editor-realistic.webp', 'VoltLab circuit editor showing the same RC circuit with realistic component packages instead of schematic symbols.', 'Realistic packages · the same circuit, physical parts'),
      shot('/img/voltlab/editor-schematic.webp', 'VoltLab schematic editor with an RC filter circuit on the CAD grid in IEC symbols.', 'Circuit editor · schematic symbols on a CAD grid'),
      shot('/img/voltlab/bode.webp', 'VoltLab guided lesson on RC low-pass filters with an AC Bode magnitude and phase plot.', 'Analysis · AC sweep and Bode plots'),
      shot('/img/voltlab/component-math.webp', 'VoltLab component information for a two-channel oscilloscope with its Vrms formula rendered offline.', 'Components · specs and formulas, fully offline'),
      shot('/img/voltlab/learn.webp', 'VoltLab guided learning curriculum listing five levels of lessons and the troubleshooting lab.', 'Guided learning · fifty lessons, five levels'),
      shot('/img/voltlab/troubleshooting.webp', 'VoltLab troubleshooting lab listing fault-finding challenges to diagnose and repair.', 'Troubleshooting · find and fix the fault'),
      shot('/img/voltlab/demos.webp', 'VoltLab demo circuits gallery with interactive starter examples.', 'Demos · eighteen circuits to explore'),
    ],
    features: [
      feature('114-part circuit canvas', 'Passives, semiconductors, integrated circuits, sources, electromechanical parts, instruments, digital logic, microcontrollers and connectors — drawn as IEC/IEEE symbols or realistic packages, with obstacle-aware wire routing, custom subcircuits and offline formula cards for every part.'),
      feature('Native MNA simulation', 'DC operating point, transient analysis with Newton-Raphson device solving, and AC sweeps with Bode plots, plus parameter sweeps and Thévenin/Norton extraction. Voltage, current-flow and power overlays update live on the canvas.'),
      feature('Virtual benchtop', 'A multi-channel oscilloscope with trigger, cursors and automatic measurements, a logic analyzer, FFT spectrum analyzer, frequency counter, a bench multimeter and a function generator — all probing the same live circuit.'),
      feature('Learn by wiring', 'Fifty guided lessons across five levels from charge and Ohm’s law to practical projects, with theory, hints and quizzes, plus 24 troubleshooting challenges on faulted schematics and 18 ready-to-run demo circuits.'),
      feature('Optional BYOK AI assistant', 'Explain, Assist or Build modes across nine providers you configure yourself, with keys held in the Android Keystore vault. It can inspect the active schematic, run analyses and propose undo-backed edits.'),
      feature('Local, portable, personal', 'Projects, progress and preferences stay on the device — no account. Share .voltlab.json circuits, export SVG and PDF schematics and CSV data, compare snapshots, and make the lab yours with themes, 21 bundled fonts, custom accents and eight languages.'),
    ],
    platforms: 'Android 7.0+ · phone & tablet',
    license: 'Apache License 2.0',
    licenseClass: 'Open source',
    licenseUrl: 'https://github.com/JuggyBob/VoltLab/blob/main/LICENSE',
    version: '1.0.0',
    repo: 'https://github.com/JuggyBob/VoltLab',
    issues: 'https://github.com/JuggyBob/VoltLab/issues',
    releases: 'https://github.com/JuggyBob/VoltLab/releases/latest',
    docs: 'https://github.com/JuggyBob/VoltLab/tree/main/docs',
    website: 'https://juggybob.github.io/VoltLab/',
    note: 'The simulator, lessons and saved projects work offline with no account. Network is used only by the optional BYOK AI assistant and the GitHub update check.',
  },
  {
    slug: 'mlforge',
    index: '12',
    name: 'ML Forge',
    category: 'Android · ML study lab',
    status: 'Coming soon',
    kind: 'app',
    tagline: 'Math, NumPy and machine learning practice that runs offline.',
    headline: {
      before: 'From calculus to transformers, ',
      accent: 'offline',
      after: '.',
    },
    summary:
      'An offline-first study lab for the math behind machine learning: a full curriculum from linear algebra, calculus, probability and statistics through optimisation, classical ML, neural networks and transformers. Lessons render LaTeX natively, 66 NumPy exercises run in a bundled on-device runtime, and spaced-repetition review, visual autograd labs, tensor-shape drills and Feynman-mode checks keep it all in memory. No ads, account or tracking; AI tutoring is optional with your own key.',
    accent: '#14b8a6',
    accentInk: '#042f2e',
    icon: '/img/mlforge/icon.png',
    hero: shot(
      '/img/mlforge/home.webp',
      'ML Forge home dashboard with the daily review queue, streak and next lesson.',
      'Home · daily review queue and next lesson'
    ),
    shots: [
      shot('/img/mlforge/prerequisite-map.webp', 'ML Forge curriculum prerequisite map showing how topics connect.', 'Curriculum · the prerequisite map'),
      shot('/img/mlforge/lesson.webp', 'ML Forge lesson reader with a natively rendered LaTeX equation.', 'Lessons · native LaTeX, fully offline'),
      shot('/img/mlforge/numpy-editor.webp', 'ML Forge NumPy lab Python editor with syntax highlighting, line numbers and snippet bar.', 'NumPy lab · the mobile Python editor'),
      shot('/img/mlforge/numpy-output.webp', 'ML Forge NumPy lab test output showing structured results and array shapes.', 'NumPy lab · structured test output'),
      shot('/img/mlforge/autograd-lab.webp', 'ML Forge live autograd and computational graph lab.', 'Visual labs · autograd, live'),
      shot('/img/mlforge/shape-drills.webp', 'ML Forge tensor shape drills with broadcasting and matmul exercises.', 'Tensor shapes · quick drills'),
      shot('/img/mlforge/feynman.webp', 'ML Forge Feynman mode asking you to explain a concept back in plain English.', 'Feynman mode · explain it back'),
      shot('/img/mlforge/ai-tutor.webp', 'ML Forge optional AI tutor answering a question about the current lesson.', 'AI tutor · optional, bring your own key'),
      shot('/img/mlforge/settings.webp', 'ML Forge settings with appearance, updater and support options.', 'Settings · themes, fonts and updates'),
    ],
    features: [
      feature('Math-to-ML curriculum', 'A structured path from linear algebra, calculus, probability and statistics through optimisation, classical ML, neural networks, transformers and modern AI engineering, with a visual prerequisite map and a glossary.'),
      feature('Practice by doing', '66 hands-on NumPy exercises in a bundled on-device runtime, bug-hunt challenges that train you to catch shape and broadcasting mistakes, tensor-shape drills and a step-by-step derivation builder.'),
      feature('Make it stick', 'SM-2-style spaced repetition with flashcards, quizzes, a unified daily review queue, Feynman-mode explanations and misconception checks that catch the classic exam traps.'),
      feature('Interactive visual labs', 'Tweak parameters and watch the math respond in the autograd and computational-graph lab, the math visualisations and the ML algorithm labs.'),
      feature('Optional AI tutor', 'Bring your own provider key or a local OpenAI-compatible endpoint for context-aware hints, breakdowns of failing tests and generated study material. Every core lesson, lab and review works without it.'),
      feature('Private and comfortable', 'No ads, paywalls, accounts or tracking. Room and DataStore keep progress on the device with local backup and import, in eight languages, fifteen offline fonts, Light/Dark/AMOLED themes and full reduced-motion support.'),
    ],
    platforms: 'Android 7.0+ · portrait',
    license: 'MIT License',
    licenseClass: 'Open source',
    licenseUrl: 'https://github.com/JuggyBob/MLForge/blob/main/LICENSE',
    version: 'unversioned',
    repo: 'https://github.com/JuggyBob/MLForge',
    issues: 'https://github.com/JuggyBob/MLForge/issues',
    releases: 'https://github.com/JuggyBob/MLForge/releases',
    docs: 'https://github.com/JuggyBob/MLForge#readme',
    website: 'https://juggybob.github.io/MLForge/',
    note: 'Every lesson, lab, drill and review queue works offline with no account. The optional AI tutor and the GitHub update check are the only network features.',
  },
];

// Prefer the published GitHub release over the fallback literal.
for (const project of projects) {
  const release = latestReleases[project.slug];
  if (release) {
    project.version = release.version;
    project.status = project.status.replace(/^v[\d.]+/, 'v' + release.version);
  }
  project.stars = latestStars[project.slug]?.count ?? null;
}

/** Phone captures are portrait; render them in a taller frame. */
export const isPortraitShot = (src: string): boolean =>
  /\/img\/(ironpulse|calcsuite|discounthunter|somnia|voltlab|mlforge)\//.test(src);

export const bySlug = (slug: string): Project => {
  const project = projects.find((item) => item.slug === slug);
  if (!project) throw new Error(`Unknown project: ${slug}`);
  return project;
};

export const otherProjects = (slug: string): Project[] => projects.filter((item) => item.slug !== slug);
