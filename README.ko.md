# lunarscape

**한 문장으로 만드는 달 풍경 포스터 — 결정론적, 의존성 없음, 오프라인.**

문장을 입력하면 포스터가 나옵니다. 선택한 날짜의 실제 달 위상, 시드 기반
노이즈로 만든 겹겹의 능선, 별밭, 에디토리얼 세리프 타이포그래피, 필름 그레인.
같은 문장 + 같은 시드 = **바이트 단위로 동일한 SVG**, 어떤 기기에서든 언제나.
네트워크도, 빌드 단계도, 의존성도 필요 없습니다 — Node 18+만 있으면 됩니다.

[English](README.md) · [Indonesia](README.id.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [简体中文](README.zh-CN.md) · **한국어** · [हिन्दी](README.hi.md)

| 포스터 2:3 | 배경화면 16:9 |
| --- | --- |
| ![quiet night over the city](https://raw.githubusercontent.com/lunarjjo/lunarscape/main/gallery/quiet-night.svg) | ![northern lights over the lake](https://raw.githubusercontent.com/lunarjjo/lunarscape/main/gallery/northern-lights.svg) |

## 빠른 시작

```bash
git clone https://github.com/lunarjjo/lunarscape.git
cd lunarscape

# 포스터(SVG) 만들기 — 설치 불필요, 의존성 없음
node bin/lunarscape.js "quiet night over the city" --seed 42 --palette midnight --out poster.svg

# 브라우저, OBS 또는 인쇄 템플릿에서 SVG 열기
xdg-open poster.svg

# 브라우저에서 실시간으로 놀기
node bin/lunarscape.js serve
# → http://127.0.0.1:4173
```

## 주요 기능

- **실제 달 위상** — 아무 날짜의 천문 위상(`--date 2026-08-15`) 또는 직접 지정
  (`--phase 0.5`는 보름달).
- **7가지 팔레트** — `midnight`, `antique`(낮의 크림색 종이), `ember`, `aurora`,
  `ice`, `violet`, `mono`.
- **4가지 비율** — `poster` 800×1200, `wallpaper` 1280×720, `story` 720×1280,
  `square` 1000×1000.
- **CLI + 웹 플레이그라운드**, 의존성 없음, 로컬 JSON API 포함
  (`/api/poster`, `/api/palettes`, `/api/aspects`).
- **결정론적** — 같은 문장과 시드로 정확히 같은 SVG. `--animate`는 별 반짝임,
  `--no-grain`은 그레인 끄기.

```bash
lunarscape "malam yang tenang" --date 2026-08-15 --palette ember --aspect story --out story.svg
lunarscape "northern lights over the lake" --seed 7 --palette aurora --aspect wallpaper --phase 0.5 --animate --out night.svg
lunarscape --list-palettes
```

갤러리는 [`gallery/`](gallery/), 라이브 데모는
**[lunarjjo.github.io/lunarscape](https://lunarjjo.github.io/lunarscape/)**.
모든 옵션과 동작 원리는 [영어 README](README.md)에 있습니다.

## 라이선스

MIT — [LICENSE](LICENSE) 참고.
