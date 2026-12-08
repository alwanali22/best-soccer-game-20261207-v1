# Kampung Kickoff — Sepak Bola Kampung 5v5

[![make.fun](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/c/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/alwanali22/best-soccer-game-20261207-v1/rank.svg)](https://make.fun/c/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/alwanali22/best-soccer-game-20261207-v1/reward.svg)](https://make.fun/c/best-soccer-game-20261207-1600)

Game sepak bola kampung 5 lawan 5 yang dibuat untuk kompetisi
[Make the best soccer game](https://make.fun/c/best-soccer-game-20261207-1600) di make.fun.
Garuda Merah melawan Biru Samudra di lapangan kampung: operan, tembakan melambung,
sprint dengan stamina, pressing lawan, dan suporter yang bersorak setiap gol.
Satu laga penuh 90 menit (2 menit waktu nyata) dan berakhir di full-time.

## Main

Buka `game/index.html` lewat server statis apa pun, misal:

```sh
cd game && python3 -m http.server 8080
```

lalu buka http://localhost:8080 di desktop Chrome.

Kontrol:

- Gerak: WASD / tombol panah
- Operan: X atau klik mouse ke arah rekan
- Tembak: Spasi (atau klik dekat gawang lawan)
- Sprint: Shift (menguras stamina, terisi lagi saat jalan biasa)
- Ganti pemain: Tab (otomatis ke pemain terdekat bola)
- Mulai: Enter — Ulang laga: R

## Struktur

- `game/index.html` — halaman game
- `game/style.css` — tampilan halaman
- `game/main.js` — boot, loop game, dan aksi pemain
- `game/pitch.js` — lapangan, garis, dan gawang
- `game/players.js` — dua tim, kontrol, operan, tembakan, AI
- `game/ball.js` — bola, tendangan, pantulan, dan gol
- `game/physics.js` — jarak, tabrakan, dan gesekan
- `game/input.js` — keyboard dan mouse
- `game/match.js` — kickoff, gol, dan full-time
- `game/hud.js` — papan skor, jam, dan spanduk
- `game/crowd.js` — suporter di tribun
- `game/audio.js` — bunyi WebAudio (tendangan, peluit, sorakan gol)

Tidak ada request jaringan: semua file, bunyi, dan gambar dibuat lokal.
Suara dibuat dengan WebAudio, tanpa file audio.

## Serahkan

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` menyalin `game/` dan `screenshots/` ke direktori output dan
menulis `dossier.json` lewat `buildDossier` dari `vendor/makefun-game.ts`.

## Lisensi

MIT — lihat `LICENSE`.
