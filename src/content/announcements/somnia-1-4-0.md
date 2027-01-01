---
title: "Somnia v1.4.0 — 82 sounds and a much faster engine"
description: "Somnia 1.4: 30 new procedural sleep sounds (82 total), a synthesis engine up to 65× faster, screen-off playback fixes, QR preset sharing and paginated widgets."
pubDate: 2026-12-31
tags: ["somnia", "release"]
images:
  - src: "/img/somnia/mix-110.webp"
    alt: "Somnia mix screen with layered ambient sounds"
    caption: "The mix screen — every sound here is synthesized locally, offline."
  - src: "/img/somnia/sleep-timer-110.webp"
    alt: "Somnia sleep timer screen"
    caption: "Sleep timer with fade-out — mixes are designed to run unattended overnight."
  - src: "/img/somnia/presets-110.webp"
    alt: "Somnia presets screen listing built-in mixes"
    caption: "Built-in presets, now shareable as QR cards and browsable inside home-screen widgets."
---

**Somnia v1.4.0 is out.** It is the largest update to the app since
the procedural sound engine replaced recorded loops: 30 new sounds
(82 total), a rebuilt synthesis core that is dramatically cheaper to
run overnight, a fix for screen-off playback stutter on multi-layer
mixes, QR-code preset sharing, and a round of navigation, onboarding
and widget improvements. Everything remains fully offline — no
account, no tracking, no network permission for the audio engine
itself.

Downloads (signed APK and AAB) and the full changelog are on the
GitHub release page: https://github.com/JuggyBob/Somnia/releases/tag/v1.4.0
Source: https://github.com/JuggyBob/Somnia

## Thirty new sounds, grounded in sleep acoustics

The library grew from 52 to 82 procedural sounds across all six
categories:

- **Color noises (+5, 12 total):** Pulsed Pink, Deep Brown Rumble,
  Soft Velvet, Warm Amber, Sleep Fan.
- **Nature & weather (+10, 31 total):** Rain on Leaves, Rain on
  Window, Misty Waterfall, Glacier Stream, Gentle Surf, Night Forest,
  Desert Wind, Cedar Grove, Evening Meadow, Snowfall Night.
- **Cozy, home & travel (+7, 23 total):** Womb Ambience, Box Fan,
  Air Purifier, Humidifier, Quiet Library, Sleeper Train, Distant Harbor.
- **Meditative & harmonic (+8, 14 total):** Delta and Theta
  isochronic tones, Schumann Resonance, Breath Wave Pacer, Cello
  Drone, Tanpura Drone, Low Om Hum, Solfeggio Drift.

The additions were chosen for sleep rather than for demo value:
slowly-evolving textures without transients, fan/hum spectra for
people who sleep with machines on, and breath-paced tones that
entrain without demanding attention.

## Engine work: 29–65× cheaper synthesis

The headline engineering change is invisible in the UI and very
visible in battery stats. The synthesis engine was refactored from
oversized per-sound render methods (10.5–22.7 KB each, hostile to
JIT compilation) into compact per-voice methods dispatched over
256-frame sub-blocks (`ClassicAmbientVoices`, `AmbientDspVoices`,
`SleepDspVoices`, now ≤1.6 KB each), with control-rate (32/64-sample)
modulation, a branchless `organicDrift` fast path, precomputed
reciprocal brown-noise steps, and cached event pan gains and phase
increments. The audio thread's block size doubled from 4096 to 8192
frames (~170 ms → ~341 ms) inside a ~2.4 s ring buffer, halving
wakeups and JNI writes to roughly 2.9 per second.

Measured as JVM time to synthesize 10 seconds of 24 kHz stereo audio
(`SomniaEngineBenchmarkTest`), v1.3.0 baseline → v1.4.0:

| Benchmark | Before | After | Speedup |
| --- | ---: | ---: | ---: |
| All 81 procedural sounds (total) | 49,266 ms | **1,677 ms** | **29.4×** |
| Single sound average | 608 ms | **20.7 ms** | **29.4×** |
| 5-layer storm mix | 3,865 ms | **70.9 ms** | **54.5×** |
| 5-layer nature mix | 3,058 ms | **48.7 ms** | **62.8×** |
| 5-layer cozy mix | 6,486 ms | **100.2 ms** | **64.7×** |
| Peak-events 5-layer mix | 5,157 ms | **87.9 ms** | **58.7×** |

For a sleep app this is the feature that matters most: a five-layer
mix that used to burn a CPU core's worth of cycles all night is now
cheap enough that overnight battery drain is dominated by everything
*except* the audio.

## Screen-off stutter, fixed properly

Multi-layer mixes could stutter roughly ten seconds after the screen
turned off — the classic Android symptom of the audio thread being
deprioritised once the device sleeps. The fix is threefold: a
dedicated non-reference-counted partial wake lock
(`Somnia:SynthWakeLock`) held on the synthesis thread, the deeper
block/ring buffers described above, and an OEM deep-buffer fallback
path for devices whose audio stacks behave differently when the
screen is off.

## Thunder that doesn't repeat itself

Sparse event sounds — above all Distant Thunder and Rolling Storm —
used to fire on a fixed cadence from a fixed stereo position, which
the ear learns within minutes. They now randomize initial delay,
inter-event spacing, pitch and timbre per strike, and thunder is
rendered as dual voices with interaural time difference and
head-shadow filtering, so rumbles drift across the stereo field the
way real weather does.

## Sharing, navigation, onboarding, widgets

- **QR preset sharing** (`PresetQrCodec`, `PresetQrDialog`): export
  any preset as a QR card PNG via ZXing and `FileProvider`; import
  by picking a card image with Android's zero-permission Photo
  Picker. No camera permission, no account, no server in between.
- **Floating bottom navbar** (`FloatingBottomNavBar`): a suspended
  pill bar with a spring-animated active highlight, subtle haptics,
  and RTL-aware drag-scrubbing — slide your finger across the tabs
  and release on the destination.
- **Onboarding** (`OnboardingScreen`): a skippable three-page
  welcome flow (Skip / Previous / Next / Get Started), remembered
  via DataStore.
- **Paginated widgets** (`SomniaMixWidgetProvider`,
  `SomniaPresetsWidgetProvider`): large preset libraries can now be
  browsed page by page directly inside the home-screen widgets,
  instead of overflowing the layout.

## Localization, tests, compatibility

v1.4.0 completes full 10-language localization: 95 new strings,
740 keys total with verified parity across English, Deutsch,
Italiano, Français, Español, Português (Brasil), 简体中文, 日本語,
हिन्दी and Русский. The suite grew to 65 passing tests — 51 DSP
synthesis tests, 6 optimization-verification tests, 5 Robolectric
feature tests, the engine benchmark, plus baseline unit and
Robolectric coverage.

Upgrading is fully backward-compatible: the Room database (v4),
saved mixes, binaural presets, session history and settings all
migrate with no data loss.

Full release notes: https://github.com/JuggyBob/Somnia/releases/tag/v1.4.0
