# lunarscape

**フレーズから生成する月の風景ポスター — 決定論的、依存ゼロ、オフライン。**

フレーズを入力するとポスターが完成します。選んだ日付の実際の月相、シード付き
ノイズから生まれる重なり合う稜線、星のフィールド、エディトリアルなセリフ体、
フィルムグレイン。同じフレーズと同じシードなら、どのマシンでもいつでも
**バイト単位で同一の SVG** を出力します。ネットワークもビルドも依存関係も不要、
Node 18+ だけで動きます。

[English](README.md) · [Indonesia](README.id.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português](README.pt.md) · [Русский](README.ru.md) · **日本語** · [简体中文](README.zh-CN.md) · [한국어](README.ko.md) · [हिन्दी](README.hi.md)

| ポスター 2:3 | 壁紙 16:9 |
| --- | --- |
| ![quiet night over the city](https://raw.githubusercontent.com/lunarjjo/lunarscape/main/gallery/quiet-night.svg) | ![northern lights over the lake](https://raw.githubusercontent.com/lunarjjo/lunarscape/main/gallery/northern-lights.svg) |

## クイックスタート

```bash
git clone https://github.com/lunarjjo/lunarscape.git
cd lunarscape

# ポスター（SVG）を書き出す — インストール不要、依存なし
node bin/lunarscape.js "quiet night over the city" --seed 42 --palette midnight --out poster.svg

# SVG をブラウザや OBS、印刷テンプレートで開く
xdg-open poster.svg

# ブラウザでライブに遊ぶ
node bin/lunarscape.js serve
# → http://127.0.0.1:4173
```

## 主な特徴

- **実際の月相** — 任意の日付の天文月相（`--date 2026-08-15`）、または手動指定
  （`--phase 0.5` で満月）。
- **7 パレット** — `midnight`、`antique`（昼のクリーム紙）、`ember`、`aurora`、
  `ice`、`violet`、`mono`。
- **4 アスペクト** — `poster` 800×1200、`wallpaper` 1280×720、`story` 720×1280、
  `square` 1000×1000。
- **CLI + Web プレイグラウンド**、依存なし。ローカル JSON API 付き
  （`/api/poster`、`/api/palettes`、`/api/aspects`）。
- **決定論的** — 同じフレーズとシードで完全に同じ SVG。`--animate` で星のまたたき、
  `--no-grain` でグレインをオフ。

```bash
lunarscape "malam yang tenang" --date 2026-08-15 --palette ember --aspect story --out story.svg
lunarscape "northern lights over the lake" --seed 7 --palette aurora --aspect wallpaper --phase 0.5 --animate --out night.svg
lunarscape --list-palettes
```

ギャラリーは [`gallery/`](gallery/)、ライブデモは
**[lunarjjo.github.io/lunarscape](https://lunarjjo.github.io/lunarscape/)**。
全オプションと仕組みは [英語 README](README.md) にあります。

## ライセンス

MIT — [LICENSE](LICENSE) を参照。
