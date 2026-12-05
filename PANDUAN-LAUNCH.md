# AKBAR – Laporan Final, Panduan Publikasi, dan Checklist

## Perbaikan dan perubahan (Tahap 8)
**Bug**
- Layar 320px bisa tergeser ke samping (header dan kartu produk).
- Desktop: klik pertama pada chip filter harga tidak berfungsi.
- Alamat dengan tanda `#` yang rusak memunculkan error JavaScript.
- Safari: status keranjang/perbandingan bisa basi setelah tombol Kembali (perbaikan pencegahan, belum diuji di Safari).

**iPhone & tampilan**
- Kolom cari, urutan, dan harga 16px agar Safari tidak memperbesar layar.
- Efek buram header diberi awalan `-webkit-` untuk Safari lama.

**SEO, ikon, kontak**
- Favicon dan ikon layar utama (sementara, huruf A).
- Deskripsi, warna tema, dan Open Graph di tiap halaman; keranjang dan checkout `noindex`.
- Footer: WhatsApp bisa diklik; email contoh dan teks jam yang belum ada tidak lagi tampil.
- Tautan Instagram dan TikTok di footer.

**Loading**
- Tanpa pustaka atau font dari luar; beranda sekitar 30 KB setelah kompresi (perkiraan, tanpa foto).
- Penanda `?v=10` agar pengunjung tidak memakai CSS/JS lama.

## Pembaruan pilihan produk
Model > kapasitas > Inter / Bea Cukai / iBox, 32 model (lihat `DAFTAR-MODEL.md`). Hasil uji terbaru: pilihan produk, keranjang, checkout 181/181; QA umum 150/150; checkout 120/120.

## Hasil pengujian Tahap 8 (Chromium)
| Pengujian | Hasil |
|---|---|
| QA menyeluruh: 7 ukuran layar (320–1440px), pencarian, filter, urutan, detail, menu, tautan, path di subfolder, validasi harga | 262/262 |
| Checkout WhatsApp | 120/120 |
| Regresi Tahap 1–6 | 75/75 |

Harga pada pengujian keranjang/checkout memakai data demo fiktif.

**Belum diuji:** iPhone/Safari asli, aplikasi WhatsApp (tautan dicegat, tidak ada pesan terkirim), situs GitHub Pages yang sudah online (hanya disimulasikan), apakah akun Instagram/TikTok benar terbuka (hanya alamat tautannya yang diuji).

## Publikasi lewat GitHub Pages (dari iPhone)
1. Di aplikasi File, ketuk ZIP untuk mengekstrak.
2. Buka github.com di Safari, masuk, buka repositori AKBAR (atau buat repositori baru; akun gratis memerlukan repositori Public).
3. Di root repositori: **Add file > Upload files**, pilih semua file `.html` dan `.md`, lalu **Commit changes**.
4. Buka folder `css`, lalu unggah `style.css`. Buka folder `js`, unggah semua file `.js` (`products.demo.js` tidak perlu). Buka `assets/images`, unggah `favicon.svg` dan `apple-touch-icon.png`.
5. Jika folder belum ada: **Add file > Create new file**, ketik mis. `js/.gitkeep`, commit, lalu unggah ke folder itu. Untuk gambar: `assets/images/.gitkeep`.
6. **Settings > Pages > Deploy from a branch**, pilih `main` dan `/ (root)`, lalu **Save**.
7. Tunggu beberapa menit, buka alamat yang ditampilkan (`https://USERNAME.github.io/NAMA-REPO/`).

`index.html` harus berada di root. Nama file peka huruf besar/kecil.

**Penting:** jika sudah mengisi `products.js` versi Anda sendiri di repositori, jangan menimpanya tanpa membandingkan.

## Checklist peluncuran
### Teknis
- [x] Semua path relatif dan ada
- [x] Tidak ada error console dalam pengujian
- [x] Tidak bergeser ke samping di 320–1440px
- [x] Data demo tidak dimuat halaman mana pun

### Wajib sebelum berjualan (BELUM)
- [ ] Isi harga per kapasitas dan kategori di `js/products.js` (tanpa ini hanya bisa "Hubungi Admin")
- [ ] Pastikan model/kategori yang tidak dijual diberi `stock: false` atau dihapus
- [ ] Isi stok, warna, spesifikasi yang pasti; ubah `verified: true`
- [ ] Foto produk dan gambar hero
- [ ] Ganti/kosongkan promo "Judul Promo", teks layanan, dan pengumuman di atas halaman
- [x] URL Instagram dan TikTok terisi
- [ ] Logo asli (opsional: ganti juga favicon)

### Setelah online (di iPhone)
- [ ] Semua halaman terbuka dan ikon tampil
- [ ] Tambah ke keranjang, checkout, WhatsApp terbuka ke +62 881-8122-996 dengan isi benar
- [ ] Kembali ke Safari: keranjang masih ada
- [ ] Tautan WhatsApp, Instagram, TikTok di footer membuka akun yang benar
