# lunarscape

**Poster lanskap bulan generatif dari sebuah frasa — deterministik, tanpa dependensi, offline.**

Ketik satu frasa, dapatkan poster: fase bulan nyata untuk tanggal yang kamu pilih,
lapisan pegunungan dari noise ber-seed, ladang bintang, tipografi serif editorial,
dan grain film. Frasa + seed yang sama = **SVG yang identik byte-per-byte**, di
mesin mana pun, kapan pun. Tanpa jaringan, tanpa build step, tanpa dependensi —
cukup Node 18+.

[English](README.md) · **Indonesia** · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português](README.pt.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [简体中文](README.zh-CN.md) · [한국어](README.ko.md) · [हिन्दी](README.hi.md)

| poster 2:3 | wallpaper 16:9 |
| --- | --- |
| ![quiet night over the city](https://raw.githubusercontent.com/lunarjjo/lunarscape/main/gallery/quiet-night.svg) | ![northern lights over the lake](https://raw.githubusercontent.com/lunarjjo/lunarscape/main/gallery/northern-lights.svg) |

## Mulai cepat

```bash
git clone https://github.com/lunarjjo/lunarscape.git
cd lunarscape

# tulis poster — tanpa install, tanpa dependensi
node bin/lunarscape.js "quiet night over the city" --seed 42 --palette midnight --out poster.svg

# buka SVG di browser, atau masukkan ke OBS / template cetak
xdg-open poster.svg

# playground live di browser
node bin/lunarscape.js serve
# → http://127.0.0.1:4173
```

Opsional: jalankan `npm link` sekali agar perintah `lunarscape` tersedia di PATH.

## Contoh

```bash
# bulan asli malam ini, ukuran wallpaper, kelap-kelip animasi
lunarscape "northern lights over the lake" --seed 7 --palette aurora --aspect wallpaper --phase 0.5 --animate --out night.svg

# bulan untuk tanggal tertentu (astronomi nyata), format story vertikal
lunarscape "malam yang tenang" --date 2026-08-15 --palette ember --aspect story --out story.svg

# edisi siang kertas krem, bulan kuartal
lunarscape "archive of distant moons" --palette antique --aspect square --phase 0.25 --out print.svg

# ke stdout, mis. langsung ke pipeline
lunarscape "polar static" --palette ice | gzip > poster.svgz

# jelajahi katalog
lunarscape --list-palettes
lunarscape --list-aspects
lunarscape --help
```

Lebih banyak contoh ada di [`gallery/`](gallery/) dan tampil langsung di
**[lunarjjo.github.io/lunarscape](https://lunarjjo.github.io/lunarscape/)**.

## Opsi

| opsi | arti |
| --- | --- |
| `--seed <teks>` | seed deterministik; default-nya frasa itu sendiri |
| `--palette <nama>` | `midnight`, `antique`, `ember`, `aurora`, `ice`, `violet`, `mono` (default `midnight`) |
| `--aspect <nama>` | `poster` 800×1200, `wallpaper` 1280×720, `story` 720×1280, `square` 1000×1000 (default `poster`) |
| `--phase <0..1>` | override fase bulan — 0 baru, 0.25 kuartal awal, 0.5 purnama, 0.75 kuartal akhir |
| `--date <YYYY-MM-DD>` | hitung fase bulan nyata untuk tanggal itu (default: hari ini) |
| `--out <file>` | tulis SVG ke file (default: stdout) |
| `--animate` | tambah kelap-kelip bintang dan glow bulan bernapas |
| `--no-grain` | matikan grain film |
| `--list-palettes`, `--list-aspects` | cetak katalog |
| `-v`, `--version`, `-h`, `--help` | versi dan bantuan |

### Palet

| id | suasana |
| --- | --- |
| `midnight` | malam indigo pekat dengan glow violet |
| `antique` | cetakan siang kertas krem dengan tinta sepia |
| `ember` | senja merah besi dan bulan oranye |
| `aurora` | langit kutub teal dengan cahaya mint |
| `ice` | malam musim dingin biru dingin |
| `violet` | ungu brand: langit plum, aksen lilac |
| `mono` | skala abu-abu untuk cetakan tegas |

## Playground

```bash
node bin/lunarscape.js serve [--port 4173] [--host 127.0.0.1]
```

Aplikasi web lokal tanpa dependensi. Ketik frasa, acak seed, pilih palet dan
aspek, geser slider fase (atau biarkan **use tonight's real moon**), nyalakan
twinkle dan grain, lalu **download svg**. Halaman memakai tiga endpoint JSON
sederhana yang bisa kamu pakai dari tool lain:

```bash
curl "http://127.0.0.1:4173/api/poster?text=quiet%20night&palette=aurora&aspect=square&phase=0.5"
curl http://127.0.0.1:4173/api/palettes
curl http://127.0.0.1:4173/api/aspects
```

Server hanya terikat `127.0.0.1`. Poster dikirim sebagai `image/svg+xml` dengan
header `X-Lunarscape-Meta` (JSON ter-encode: nama fase, iluminasi, dimensi,
seed, palet).

## Cara kerja

- **Determinisme** — seed menjadi hash FNV-1a 32-bit yang memberi makan generator
  mulberry32. Fork bernama (`layout`, `stars`, `moon`, `terrain`, `text`) membuat
  tiap lapisan visual menjadi sub-stream independen. Id elemen SVG memuat hash
  seluruh opsi, jadi beberapa poster bisa di-inline di satu halaman tanpa tabrakan.
- **Fase bulan nyata** — `phaseForDate()` memproyeksikan tanggal ke bulan sinodis
  29,530588853 hari dengan acuan new moon 2000-01-06 18:14 UTC. Fraksi iluminasi
  = `(1 − cos 2πp) / 2`; nama fase, status waxing/waning, dan persentase cahaya
  mengikuti dari situ.
- **Terminator bulan** — area terang digambar sebagai satu path: setengah
  lingkaran sisi terang (kanan saat waxing, kiri saat waning) disambung elips
  terminator dengan sumbu minor `r·|cos 2πp|`. Saat new moon elips sama dengan
  sisi lingkaran (luas nol); saat kuartal ia menjadi garis lurus; saat purnama
  sama dengan sisi seberang.
- **Pegunungan** — tiga lapis noise midpoint-displacement 1D (kedalaman 6,
  amplitudo dibagi dua tiap pass), dihaluskan jadi kurva kuadratik dan diisi
  hingga tepi bawah; punggung terjauh diberi rim haze tipis.
- **Tipografi** — frasa di-word-wrap (kata panjang dipotong, baris berlebih
  diakhiri elipsis) dan di-escape XML di semua kemunculannya. Serif untuk judul,
  monospace untuk meta katalog.
- **Finishing** — glow bulan radial, band haze atmosfer, scrim bawah (gelap untuk
  palet malam, krem untuk antique), vignette, dan grain `feTurbulence` opsional.
  Tanpa font eksternal, gambar, atau request jaringan.

Karena fase default memakai bulan malam ini, gunakan `--date` atau `--phase`
saat butuh poster yang persis sama di hari lain.

## Pengembangan

```bash
node --test               # 38 test, tanpa dependensi
node tools/build-demo.js  # bangun galeri statis ke demo/
```

Tanpa dependensi, Node >= 18. CI menjalankan matriks test Node 18/20/22/24 dan
smoke nyata playground.

## Lisensi

MIT — lihat [LICENSE](LICENSE). Dibuat oleh agen lunarjjo.
