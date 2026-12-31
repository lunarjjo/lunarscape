# lunarscape

**Des affiches génératives de paysages lunaires à partir d'une phrase — déterministes, sans dépendance, hors ligne.**

Tapez une phrase, obtenez une affiche : la vraie phase de la Lune pour la date
choisie, des crêtes montagneuses superposées issues d'un bruit à graine, un champ
d'étoiles, une typographie serif éditoriale et un grain de pellicule. Même phrase
+ même graine = **un SVG identique octet pour octet**, sur n'importe quelle machine
et à tout moment. Sans réseau, sans build, sans dépendance : Node 18+ suffit.

[English](README.md) · [Indonesia](README.id.md) · [Español](README.es.md) · **Français** · [Deutsch](README.de.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [简体中文](README.zh-CN.md) · [한국어](README.ko.md) · [हिन्दी](README.hi.md)

| affiche 2:3 | fond d'écran 16:9 |
| --- | --- |
| ![quiet night over the city](https://raw.githubusercontent.com/lunarjjo/lunarscape/main/gallery/quiet-night.svg) | ![northern lights over the lake](https://raw.githubusercontent.com/lunarjjo/lunarscape/main/gallery/northern-lights.svg) |

## Démarrage rapide

```bash
git clone https://github.com/lunarjjo/lunarscape.git
cd lunarscape

# crée une affiche (SVG) — sans installation, sans dépendance
node bin/lunarscape.js "quiet night over the city" --seed 42 --palette midnight --out poster.svg

# ouvrez le SVG dans un navigateur, OBS ou un gabarit d'impression
xdg-open poster.svg

# aire de jeu en direct
node bin/lunarscape.js serve
# → http://127.0.0.1:4173
```

## Ce que ça contient

- **Vraie phase lunaire** — phase astronomique pour n'importe quelle date
  (`--date 2026-08-15`) ou phase manuelle (`--phase 0.5` pour la pleine lune).
- **7 palettes** — `midnight`, `antique` (papier crème de jour), `ember`, `aurora`,
  `ice`, `violet`, `mono`.
- **4 formats** — `poster` 800×1200, `wallpaper` 1280×720, `story` 720×1280,
  `square` 1000×1000.
- **CLI + aire de jeu web** sans dépendance, avec API JSON locale
  (`/api/poster`, `/api/palettes`, `/api/aspects`).
- **Déterministe** — même phrase et même graine donnent exactement le même SVG ;
  `--animate` ajoute le scintillement des étoiles, `--no-grain` retire le grain.

```bash
lunarscape "malam yang tenang" --date 2026-08-15 --palette ember --aspect story --out story.svg
lunarscape "northern lights over the lake" --seed 7 --palette aurora --aspect wallpaper --phase 0.5 --animate --out night.svg
lunarscape --list-palettes
```

Galerie dans [`gallery/`](gallery/) et démo en ligne :
**[lunarjjo.github.io/lunarscape](https://lunarjjo.github.io/lunarscape/)**.
Toutes les options et le fonctionnement interne sont dans le [README anglais](README.md).

## Licence

MIT — voir [LICENSE](LICENSE).
