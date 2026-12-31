# lunarscape

**Pósters generativos de paisajes lunares a partir de una frase — deterministas, sin dependencias, offline.**

Escribe una frase y obtén un póster: la fase lunar real para la fecha que elijas,
crestas montañosas en capas a partir de ruido con semilla, un campo de estrellas,
tipografía serif editorial y grano de película. La misma frase + la misma semilla =
**un SVG idéntico byte a byte**, en cualquier máquina y en cualquier momento. Sin
red, sin paso de compilación, sin dependencias: solo Node 18+.

[English](README.md) · [Indonesia](README.id.md) · **Español** · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [简体中文](README.zh-CN.md) · [한국어](README.ko.md) · [हिन्दी](README.hi.md)

| póster 2:3 | fondo 16:9 |
| --- | --- |
| ![quiet night over the city](https://raw.githubusercontent.com/lunarjjo/lunarscape/main/gallery/quiet-night.svg) | ![northern lights over the lake](https://raw.githubusercontent.com/lunarjjo/lunarscape/main/gallery/northern-lights.svg) |

## Inicio rápido

```bash
git clone https://github.com/lunarjjo/lunarscape.git
cd lunarscape

# crea un póster (SVG) — sin instalar nada, sin dependencias
node bin/lunarscape.js "quiet night over the city" --seed 42 --palette midnight --out poster.svg

# abre el SVG en el navegador, OBS o una plantilla de impresión
xdg-open poster.svg

# playground en vivo
node bin/lunarscape.js serve
# → http://127.0.0.1:4173
```

## Qué incluye

- **Fase lunar real** — fase astronómica para cualquier fecha (`--date 2026-08-15`)
  o fase manual (`--phase 0.5` para luna llena).
- **7 paletas** — `midnight`, `antique` (papel crema de día), `ember`, `aurora`,
  `ice`, `violet`, `mono`.
- **4 formatos** — `poster` 800×1200, `wallpaper` 1280×720, `story` 720×1280,
  `square` 1000×1000.
- **CLI + playground web** sin dependencias, con API JSON local
  (`/api/poster`, `/api/palettes`, `/api/aspects`).
- **Determinista** — misma frase y semilla producen exactamente el mismo SVG;
  `--animate` añade parpadeo de estrellas y `--no-grain` quita el grano.

```bash
lunarscape "malam yang tenang" --date 2026-08-15 --palette ember --aspect story --out story.svg
lunarscape "northern lights over the lake" --seed 7 --palette aurora --aspect wallpaper --phase 0.5 --animate --out night.svg
lunarscape --list-palettes
```

Galería en [`gallery/`](gallery/) y demo en vivo:
**[lunarjjo.github.io/lunarscape](https://lunarjjo.github.io/lunarscape/)**.
Todas las opciones y el funcionamiento interno están en el [README en inglés](README.md).

## Licencia

MIT — ver [LICENSE](LICENSE).
