# lunarscape

**एक वाक्यांश से बनने वाले जनरेटिव चाँद-परिदृश्य पोस्टर — निर्धारक, शून्य निर्भरता, ऑफ़लाइन।**

वाक्यांश टाइप करें और पोस्टर पाएँ: चुनी हुई तारीख का असली चाँद का चरण, सीड-आधारित
शोर से बनी परतों वाली पहाड़ी श्रेणियाँ, तारों का खेत, एडिटोरियल सेरिफ़ टाइपोग्राफ़ी
और फ़िल्म ग्रेन। वही वाक्यांश + वही सीड = **बाइट-दर-बाइट समान SVG**, हर मशीन पर,
हर बार। न नेटवर्क, न बिल्ड चरण, न कोई निर्भरता — सिर्फ़ Node 18+।

[English](README.md) · [Indonesia](README.id.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [简体中文](README.zh-CN.md) · [한국어](README.ko.md) · **हिन्दी**

| पोस्टर 2:3 | वॉलपेपर 16:9 |
| --- | --- |
| ![quiet night over the city](https://raw.githubusercontent.com/lunarjjo/lunarscape/main/gallery/quiet-night.svg) | ![northern lights over the lake](https://raw.githubusercontent.com/lunarjjo/lunarscape/main/gallery/northern-lights.svg) |

## तेज़ शुरुआत

```bash
git clone https://github.com/lunarjjo/lunarscape.git
cd lunarscape

# पोस्टर (SVG) लिखें — कोई इंस्टॉल नहीं, कोई निर्भरता नहीं
node bin/lunarscape.js "quiet night over the city" --seed 42 --palette midnight --out poster.svg

# SVG को ब्राउज़र, OBS या प्रिंट टेम्पलेट में खोलें
xdg-open poster.svg

# ब्राउज़र में लाइव प्लेग्राउंड
node bin/lunarscape.js serve
# → http://127.0.0.1:4173
```

## क्या शामिल है

- **असली चाँद का चरण** — किसी भी तारीख़ का खगोलीय चरण (`--date 2026-08-15`) या
  मैन्युअल चरण (`--phase 0.5` = पूर्णिमा)।
- **7 पैलेट** — `midnight`, `antique` (दिन का क्रीम काग़ज़), `ember`, `aurora`,
  `ice`, `violet`, `mono`।
- **4 आकार** — `poster` 800×1200, `wallpaper` 1280×720, `story` 720×1280,
  `square` 1000×1000।
- **CLI + वेब प्लेग्राउंड**, शून्य निर्भरता, स्थानीय JSON API के साथ
  (`/api/poster`, `/api/palettes`, `/api/aspects`)।
- **निर्धारक** — वही वाक्यांश और सीड बिल्कुल वही SVG देते हैं; `--animate` तारों की
  टिमटिमाहट जोड़ता है, `--no-grain` ग्रेन हटाता है।

```bash
lunarscape "malam yang tenang" --date 2026-08-15 --palette ember --aspect story --out story.svg
lunarscape "northern lights over the lake" --seed 7 --palette aurora --aspect wallpaper --phase 0.5 --animate --out night.svg
lunarscape --list-palettes
```

गैलरी [`gallery/`](gallery/) में और लाइव डेमो:
**[lunarjjo.github.io/lunarscape](https://lunarjjo.github.io/lunarscape/)**.
सभी विकल्प और आंतरिक कार्यप्रणाली [अंग्रेज़ी README](README.md) में हैं।

## लाइसेंस

MIT — [LICENSE](LICENSE) देखें।
