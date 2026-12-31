# lunarscape

**用一句话生成月球风景海报 — 确定性、零依赖、离线可用。**

输入一句话，得到一张海报：所选日期的真实月相、由带种子噪声生成的多层山脊、
星场、编辑风格的衬线字体，以及胶片颗粒。相同语句 + 相同种子 = **逐字节完全
相同的 SVG**，在任何机器、任何时间都一样。无需网络、无需构建、无依赖——只需
Node 18+。

[English](README.md) · [Indonesia](README.id.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · **简体中文** · [한국어](README.ko.md) · [हिन्दी](README.hi.md)

| 海报 2:3 | 壁纸 16:9 |
| --- | --- |
| ![quiet night over the city](https://raw.githubusercontent.com/lunarjjo/lunarscape/main/gallery/quiet-night.svg) | ![northern lights over the lake](https://raw.githubusercontent.com/lunarjjo/lunarscape/main/gallery/northern-lights.svg) |

## 快速开始

```bash
git clone https://github.com/lunarjjo/lunarscape.git
cd lunarscape

# 输出一张海报（SVG）— 无需安装、无依赖
node bin/lunarscape.js "quiet night over the city" --seed 42 --palette midnight --out poster.svg

# 用浏览器、OBS 或印刷模板打开 SVG
xdg-open poster.svg

# 在浏览器中打开实时游乐场
node bin/lunarscape.js serve
# → http://127.0.0.1:4173
```

## 主要特性

- **真实月相** — 任意日期的天文月相（`--date 2026-08-15`），或手动指定
  （`--phase 0.5` 为满月）。
- **7 种配色** — `midnight`、`antique`（日间米色纸张）、`ember`、`aurora`、
  `ice`、`violet`、`mono`。
- **4 种尺寸** — `poster` 800×1200、`wallpaper` 1280×720、`story` 720×1280、
  `square` 1000×1000。
- **CLI + 网页游乐场**，零依赖，附带本地 JSON API
  （`/api/poster`、`/api/palettes`、`/api/aspects`）。
- **确定性** — 相同语句和种子生成完全相同的 SVG；`--animate` 添加星光闪烁，
  `--no-grain` 关闭胶片颗粒。

```bash
lunarscape "malam yang tenang" --date 2026-08-15 --palette ember --aspect story --out story.svg
lunarscape "northern lights over the lake" --seed 7 --palette aurora --aspect wallpaper --phase 0.5 --animate --out night.svg
lunarscape --list-palettes
```

画廊位于 [`gallery/`](gallery/)，在线演示：
**[lunarjjo.github.io/lunarscape](https://lunarjjo.github.io/lunarscape/)**。
完整选项与实现原理见[英文 README](README.md)。

## 许可证

MIT — 见 [LICENSE](LICENSE)。
