# Catatan gaya dari VIDEO REFRENSI

Gaya aktif: komposisi **EduLight** (props `"comp":"EduLight"`), dibuat 9 Des 2026.

## Sudah diolah
- Video: `Promo DAIFEST 2026 Astra Daihatsu SM Raja.mp4` — latar putih hangat, judul tebal + kata aksen berwarna, kartu putih melayang dengan bayangan lembut, kalimat kecil miring abu-abu.
- Video: `WhatsApp Video 2026-12-09 at 21.04.57.mp4` — judul huruf ramping kapital (kata aksen merah), label kecil "// langkah", badge nomor hitam, stempel merah miring, presenter di bawah layar.
- Foto (dipotong latarnya dengan `cutout.py`, disimpan di `public/ref/`):
  - `WhatsApp Image 2026-11-19 at 08.27.51.jpeg` → `presenter-tunjuk-1.png` (menunjuk ke atas, menoleh)
  - `WhatsApp Image 2026-11-19 at 08.27.51 (1).jpeg` → `presenter-tunjuk-2.png` (dua jari ke atas)
  - `WhatsApp Image 2026-11-19 at 08.27.51 (2).jpeg` → `presenter-tunjuk-3.png` (lengan menunjuk ke kiri atas)
  - `WhatsApp Image 2026-11-19 at 08.27.51 (3).jpeg` → `presenter-jempol.png` (dua jempol, dipakai di penutup)

## Prop tambahan EduLight
- `people`: daftar foto presenter (path `ref/....png`) yang dipakai bergantian di pembuka, intro, dan tiap poin.
- `ctaPerson`: foto presenter untuk penutup (default `ref/presenter-jempol.png`).
- Di judul poin/CTA, kata terakhir otomatis merah; beri tanda `*` di depan kata lain untuk memilih kata aksen.
