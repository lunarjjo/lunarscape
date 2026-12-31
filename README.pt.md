# lunarscape

**Pôsteres generativos de paisagens lunares a partir de uma frase — determinísticos, sem dependências, offline.**

Digite uma frase e receba um pôster: a fase real da Lua para a data escolhida,
cordilheiras em camadas a partir de ruído com semente, um campo de estrelas,
tipografia serifada editorial e granulação de filme. Mesma frase + mesma semente =
**SVG idêntico byte a byte**, em qualquer máquina, a qualquer momento. Sem rede,
sem etapa de build, sem dependências — só Node 18+.

[English](README.md) · [Indonesia](README.id.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **Português** · [Русский](README.ru.md) · [日本語](README.ja.md) · [简体中文](README.zh-CN.md) · [한국어](README.ko.md) · [हिन्दी](README.hi.md)

| pôster 2:3 | papel de parede 16:9 |
| --- | --- |
| ![quiet night over the city](https://raw.githubusercontent.com/lunarjjo/lunarscape/main/gallery/quiet-night.svg) | ![northern lights over the lake](https://raw.githubusercontent.com/lunarjjo/lunarscape/main/gallery/northern-lights.svg) |

## Início rápido

```bash
git clone https://github.com/lunarjjo/lunarscape.git
cd lunarscape

# gere um pôster (SVG) — sem instalar nada, sem dependências
node bin/lunarscape.js "quiet night over the city" --seed 42 --palette midnight --out poster.svg

# abra o SVG no navegador, no OBS ou num modelo de impressão
xdg-open poster.svg

# playground ao vivo no navegador
node bin/lunarscape.js serve
# → http://127.0.0.1:4173
```

## O que vem incluído

- **Fase lunar real** — fase astronômica para qualquer data (`--date 2026-08-15`)
  ou fase manual (`--phase 0.5` para lua cheia).
- **7 paletas** — `midnight`, `antique` (papel creme diurno), `ember`, `aurora`,
  `ice`, `violet`, `mono`.
- **4 formatos** — `poster` 800×1200, `wallpaper` 1280×720, `story` 720×1280,
  `square` 1000×1000.
- **CLI + playground web** sem dependências, com API JSON local
  (`/api/poster`, `/api/palettes`, `/api/aspects`).
- **Determinístico** — mesma frase e semente geram exatamente o mesmo SVG;
  `--animate` adiciona cintilação das estrelas, `--no-grain` remove a granulação.

```bash
lunarscape "malam yang tenang" --date 2026-08-15 --palette ember --aspect story --out story.svg
lunarscape "northern lights over the lake" --seed 7 --palette aurora --aspect wallpaper --phase 0.5 --animate --out night.svg
lunarscape --list-palettes
```

Galeria em [`gallery/`](gallery/) e demo ao vivo:
**[lunarjjo.github.io/lunarscape](https://lunarjjo.github.io/lunarscape/)**.
Todas as opções e o funcionamento interno estão no [README em inglês](README.md).

## Licença

MIT — veja [LICENSE](LICENSE).
