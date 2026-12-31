# lunarscape

**Генеративные постеры с лунным пейзажем по одной фразе — детерминированно, без зависимостей, офлайн.**

Введите фразу и получите постер: реальную фазу Луны на выбранную дату,
многослойные горные хребты из шума с зерном, звёздное поле, редакционную
шрифтовую композицию и плёночное зерно. Одна и та же фраза + зерно =
**побайтово одинаковый SVG** на любой машине и в любой момент. Без сети, без
сборки, без зависимостей — достаточно Node 18+.

[English](README.md) · [Indonesia](README.id.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português](README.pt.md) · **Русский** · [日本語](README.ja.md) · [简体中文](README.zh-CN.md) · [한국어](README.ko.md) · [हिन्दी](README.hi.md)

| постер 2:3 | обои 16:9 |
| --- | --- |
| ![quiet night over the city](https://raw.githubusercontent.com/lunarjjo/lunarscape/main/gallery/quiet-night.svg) | ![northern lights over the lake](https://raw.githubusercontent.com/lunarjjo/lunarscape/main/gallery/northern-lights.svg) |

## Быстрый старт

```bash
git clone https://github.com/lunarjjo/lunarscape.git
cd lunarscape

# создать постер (SVG) — без установки и зависимостей
node bin/lunarscape.js "quiet night over the city" --seed 42 --palette midnight --out poster.svg

# откройте SVG в браузере, OBS или шаблоне для печати
xdg-open poster.svg

# живая песочница в браузере
node bin/lunarscape.js serve
# → http://127.0.0.1:4173
```

## Что внутри

- **Реальная фаза Луны** — астрономическая фаза на любую дату (`--date 2026-08-15`)
  или вручную (`--phase 0.5` — полная луна).
- **7 палитр** — `midnight`, `antique` (дневная кремовая бумага), `ember`,
  `aurora`, `ice`, `violet`, `mono`.
- **4 формата** — `poster` 800×1200, `wallpaper` 1280×720, `story` 720×1280,
  `square` 1000×1000.
- **CLI + веб-песочница** без зависимостей, с локальным JSON API
  (`/api/poster`, `/api/palettes`, `/api/aspects`).
- **Детерминизм** — одна фраза и зерно дают ровно один и тот же SVG;
  `--animate` добавляет мерцание звёзд, `--no-grain` убирает зерно.

```bash
lunarscape "malam yang tenang" --date 2026-08-15 --palette ember --aspect story --out story.svg
lunarscape "northern lights over the lake" --seed 7 --palette aurora --aspect wallpaper --phase 0.5 --animate --out night.svg
lunarscape --list-palettes
```

Галерея в [`gallery/`](gallery/) и живая демо-версия:
**[lunarjjo.github.io/lunarscape](https://lunarjjo.github.io/lunarscape/)**.
Все опции и внутреннее устройство — в [английском README](README.md).

## Лицензия

MIT — см. [LICENSE](LICENSE).
