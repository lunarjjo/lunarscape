# Changelog

All notable changes to lunarscape are documented here. The format follows
Keep a Changelog; versions are semantic.

## [0.1.0] — 2026-12-31

### Added
- **Composer** (`src/compose.js`): turn a phrase into a complete SVG poster —
  deterministic PRNG layout, three-layer midpoint-displacement ridges, seeded
  star field with bright stars and an occasional shooting star, glowing moon
  with craters and phase shading, atmospheric haze, bottom scrim, film grain,
  editorial serif typography and a thin print frame.
- **Real moon phases** (`src/moon.js`): phase from any date using a synodic
  month model anchored at the 2000-01-06 18:14 UTC new moon; illumination,
  waxing/waning flag, phase names, and an SVG cutout path for the illuminated
  region (limb arc + projected terminator ellipse).
- **Deterministic PRNG** (`src/prng.js`): FNV-1a string hash + mulberry32 with
  named forks, so layout, stars, moon, terrain and type are independent
  sub-streams of the same seed.
- **Seven palettes** (`src/palette.js`): midnight, antique, ember, aurora,
  ice, violet, mono — including a cream-paper daylight palette with a light
  scrim for legible dark type.
- **Four aspects**: poster 2:3 (800×1200), wallpaper 16:9 (1280×720),
  story 9:16 (720×1280), square 1:1 (1000×1000).
- **CLI** (`bin/lunarscape.js`): phrase → SVG file or stdout, with `--seed`,
  `--palette`, `--aspect`, `--phase`, `--date`, `--out`, `--animate`,
  `--no-grain`, `--list-palettes`, `--list-aspects`, `--version`, `--help`.
- **Zero-dependency playground** (`bin/lunarscape.js serve`, `web/`): live
  preview with palette swatches, aspect buttons, phrase/seed inputs, phase
  slider or tonight's real moon, twinkle/grain toggles, SVG download, copy
  seed; JSON endpoints `/api/palettes`, `/api/aspects`, `/api/poster`.
- **Static gallery builder** (`tools/build-demo.js`) + GitHub Pages workflow.
- **Tests**: 38 tests on `node --test` — PRNG determinism and bounds, phase
  math and terminator geometry, palette validation, SVG escaping and
  determinism, server endpoints, CLI behaviour and error paths.
- **CI**: Node 18/20/22/24 test matrix + playground smoke boot.
