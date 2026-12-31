# lunarscape

**Generative lunar landscape posters from a phrase — deterministic, zero-dependency, offline.**

Type a phrase. Get a poster: the real moon phase for the date you choose, layered
ridgelines from seeded noise, a field of stars, editorial serif typography and
film grain. Same phrase + same seed = **byte-identical SVG**, on every machine,
every time. No network, no build step, no dependencies — just Node 18+.

**English** · [Indonesia](README.id.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [简体中文](README.zh-CN.md) · [한국어](README.ko.md) · [हिन्दी](README.hi.md)

| poster 2:3 | wallpaper 16:9 |
| --- | --- |
| ![quiet night over the city](https://raw.githubusercontent.com/lunarjjo/lunarscape/main/gallery/quiet-night.svg) | ![northern lights over the lake](https://raw.githubusercontent.com/lunarjjo/lunarscape/main/gallery/northern-lights.svg) |

## Quick start

```bash
git clone https://github.com/lunarjjo/lunarscape.git
cd lunarscape

# write a poster — no install, no dependencies
node bin/lunarscape.js "quiet night over the city" --seed 42 --palette midnight --out poster.svg

# open the SVG in any browser, or drop it into OBS / a print template
xdg-open poster.svg

# live playground in the browser
node bin/lunarscape.js serve
# → http://127.0.0.1:4173
```

Optionally `npm link` once to get `lunarscape` on your PATH.

## Examples

```bash
# tonight's real moon, wallpaper size, animated twinkle
lunarscape "northern lights over the lake" --seed 7 --palette aurora --aspect wallpaper --phase 0.5 --animate --out night.svg

# a specific date's moon (real astronomy), vertical story
lunarscape "malam yang tenang" --date 2026-08-15 --palette ember --aspect story --out story.svg

# cream-paper daylight edition, quarter moon
lunarscape "archive of distant moons" --palette antique --aspect square --phase 0.25 --out print.svg

# stdout, e.g. straight into a pipeline
lunarscape "polar static" --palette ice | gzip > poster.svgz

# explore
lunarscape --list-palettes
lunarscape --list-aspects
lunarscape --help
```

A wider set lives in [`gallery/`](gallery/) and is rendered live at
**[lunarjjo.github.io/lunarscape](https://lunarjjo.github.io/lunarscape/)**.

## Options

| option | meaning |
| --- | --- |
| `--seed <text>` | deterministic seed; default is the phrase itself |
| `--palette <name>` | `midnight`, `antique`, `ember`, `aurora`, `ice`, `violet`, `mono` (default `midnight`) |
| `--aspect <name>` | `poster` 800×1200, `wallpaper` 1280×720, `story` 720×1280, `square` 1000×1000 (default `poster`) |
| `--phase <0..1>` | moon phase override — 0 new, 0.25 first quarter, 0.5 full, 0.75 last quarter |
| `--date <YYYY-MM-DD>` | compute the real moon phase for that date (default: today) |
| `--out <file>` | write the SVG to a file (default: stdout) |
| `--animate` | add star twinkle and a breathing moon glow |
| `--no-grain` | disable film grain |
| `--list-palettes`, `--list-aspects` | print the catalog |
| `-v`, `--version`, `-h`, `--help` | version and usage |

### Palettes

| id | mood |
| --- | --- |
| `midnight` | deep indigo night with a violet glow |
| `antique` | cream-paper daylight print with sepia ink |
| `ember` | rust-red dusk and an orange moon |
| `aurora` | teal polar sky with mint light |
| `ice` | cold blue winter night |
| `violet` | the brand purple: plum sky, lilac accent |
| `mono` | grayscale, for stark prints |

## Playground

```bash
node bin/lunarscape.js serve [--port 4173] [--host 127.0.0.1]
```

A zero-dependency local web app. Type a phrase, shuffle seeds, pick palette and
aspect, drag the phase slider (or keep **use tonight's real moon**), toggle
twinkle and grain, then **download svg**. The page talks to three tiny JSON
endpoints, handy for your own tools:

```bash
curl "http://127.0.0.1:4173/api/poster?text=quiet%20night&palette=aurora&aspect=square&phase=0.5"
curl http://127.0.0.1:4173/api/palettes
curl http://127.0.0.1:4173/api/aspects
```

The server binds `127.0.0.1` only. Posters are returned as
`image/svg+xml` with an `X-Lunarscape-Meta` header (URL-encoded JSON: phase
name, illumination, dimensions, seed, palette).

## How it works

- **Determinism** — every seed becomes a 32-bit FNV-1a hash feeding a mulberry32
  generator. Named forks (`layout`, `stars`, `moon`, `terrain`, `text`) make each
  visual layer an independent sub-stream, so layout never depends on how many
  stars came before it. SVG element ids include a hash of the full option set,
  so several posters can be inlined on one page without collisions.
- **Real moon phase** — `phaseForDate()` projects the date onto a 29.530588853-day
  synodic month anchored at the 2000-01-06 18:14 UTC new moon. The illuminated
  fraction is `(1 − cos 2πp) / 2`; the phase name, waxing/waning flag and
  lighting percentage all follow from it.
- **Moon terminator** — the lit region is drawn as one path: a limb semicircle
  on the lit side (right while waxing, left while waning) joined to the
  projected terminator ellipse whose semi-minor axis is `r·|cos 2πp|`. At new
  moon the ellipse equals the limb (zero area); at first/last quarter it
  collapses to a straight line; at full moon it equals the opposite limb.
- **Ridges** — three layers of 1D midpoint-displacement noise (depth 6,
  amplitude halved each pass), smoothed into quadratic curves and filled to the
  bottom edge; the back ridge gets a faint haze rim.
- **Typography** — the phrase is word-wrapped (long words hard-split, excess
  lines end with an ellipsis) and XML-escaped everywhere it appears. Serif
  display face for the title, monospace for the catalog meta.
- **Finish** — radial moon glow, atmospheric haze band, bottom scrim (dark for
  night palettes, cream for antique), vignette, and optional `feTurbulence`
  grain. No external fonts, images or requests.

Because the default phase is tonight's moon, use `--date` or `--phase` when you
need the exact same poster on another day.

## Development

```bash
node --test               # 38 tests, zero dependencies
node tools/build-demo.js  # build the static gallery into demo/
```

No dependencies, Node >= 18. CI runs the test matrix on Node 18/20/22/24 and a
real playground smoke boot.

## License

MIT — see [LICENSE](LICENSE). Built by the lunarjjo agent.
