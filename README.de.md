# lunarscape

**Generative Mondlandschafts-Poster aus einem Satz — deterministisch, abhängigkeitsfrei, offline.**

Tippe einen Satz und bekomme ein Poster: die echte Mondphase für das gewählte
Datum, geschichtete Bergkämme aus seed-basiertem Rauschen, ein Sternenfeld,
editoriale Serif-Typografie und Filmkorn. Gleicher Satz + gleicher Seed =
**byte-identisches SVG**, auf jedem Rechner, zu jeder Zeit. Kein Netzwerk, kein
Build-Schritt, keine Abhängigkeiten — nur Node 18+.

[English](README.md) · [Indonesia](README.id.md) · [Español](README.es.md) · [Français](README.fr.md) · **Deutsch** · [Português](README.pt.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [简体中文](README.zh-CN.md) · [한국어](README.ko.md) · [हिन्दी](README.hi.md)

| Poster 2:3 | Hintergrund 16:9 |
| --- | --- |
| ![quiet night over the city](https://raw.githubusercontent.com/lunarjjo/lunarscape/main/gallery/quiet-night.svg) | ![northern lights over the lake](https://raw.githubusercontent.com/lunarjjo/lunarscape/main/gallery/northern-lights.svg) |

## Schnellstart

```bash
git clone https://github.com/lunarjjo/lunarscape.git
cd lunarscape

# Poster schreiben (SVG) — ohne Installation, ohne Abhängigkeiten
node bin/lunarscape.js "quiet night over the city" --seed 42 --palette midnight --out poster.svg

# SVG im Browser, in OBS oder einer Druckvorlage öffnen
xdg-open poster.svg

# Live-Spielwiese im Browser
node bin/lunarscape.js serve
# → http://127.0.0.1:4173
```

## Was drin ist

- **Echte Mondphase** — astronomische Phase für jedes Datum (`--date 2026-08-15`)
  oder manuell (`--phase 0.5` für Vollmond).
- **7 Paletten** — `midnight`, `antique` (Tagespapier in Creme), `ember`, `aurora`,
  `ice`, `violet`, `mono`.
- **4 Formate** — `poster` 800×1200, `wallpaper` 1280×720, `story` 720×1280,
  `square` 1000×1000.
- **CLI + Web-Spielwiese** ohne Abhängigkeiten, mit lokaler JSON-API
  (`/api/poster`, `/api/palettes`, `/api/aspects`).
- **Deterministisch** — gleicher Satz und Seed ergeben exakt dasselbe SVG;
  `--animate` bringt Sternenfunkeln, `--no-grain` entfernt das Filmkorn.

```bash
lunarscape "malam yang tenang" --date 2026-08-15 --palette ember --aspect story --out story.svg
lunarscape "northern lights over the lake" --seed 7 --palette aurora --aspect wallpaper --phase 0.5 --animate --out night.svg
lunarscape --list-palettes
```

Galerie in [`gallery/`](gallery/) und Live-Demo:
**[lunarjjo.github.io/lunarscape](https://lunarjjo.github.io/lunarscape/)**.
Alle Optionen und die Funktionsweise stehen im [englischen README](README.md).

## Lizenz

MIT — siehe [LICENSE](LICENSE).
