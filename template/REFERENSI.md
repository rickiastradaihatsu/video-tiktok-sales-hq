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

## Voice over SINKRON (sejak 15 Des 2026)
Masalah lama: video dirender 24 dtk dengan adegan berdurasi tetap, lalu SATU file narasi ditempel dan dipercepat
sampai 1,2x → narasi bergeser dari gambar; kalimat instruksi gaya di prompt TTS ikut terbaca di awal.
Cara baru (template/sinkron.py):
1. Narasi dipecah per adegan: hook, intro, p1..p4, cta. Tiap bagian dibuat audionya sendiri; prompt TTS = HANYA teks naskah.
2. Audio tiap bagian diambil lewat workflow "Voice over Dimas" (video wadah videos/_sil/blank20.mp4, hasil videos/<tgl>/vo/v<N>_<key>.mp4).
3. sinkron.py memotong sunyi, (bila faster-whisper ada) membuang kata di luar naskah, mengukur durasi,
   lalu mengisi props.timing → tiap adegan EduLight sepanjang narasinya. Narasi mulai ±0,2 dtk setelah adegan berganti.
4. Durasi video BEBAS (boleh di atas 24 detik): video mengikuti narasi, bukan sebaliknya.
5. Cek akhir pada file jadi (cekAkhir di laporan): durasi gambar = suara, tiap narasi mulai & selesai di dalam adegannya,
   (bila whisper ada) kata yang terdengar per adegan = naskahnya, dan lembar cek videos/<tgl>/v<N>_cek.png (1 frame per adegan).
6. Laporan videos/<tgl>/v<N>.json: ok, timing, segmen, cekAkhir, perluDiulang. ok=false → buat ulang audio bagian itu, jangan posting.
