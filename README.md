# Cizzy Bot — website

Buka `index.html` di browser (atau upload semua file ke GitHub Pages / hosting). Semua file sejajar, tanpa folder.

## Data langsung dari script bot
Semua isi (nama, nomor, owner, harga sewa, fitur, 160+ perintah, tema list, catatan update) dibaca dari `data.js`,
yang dibuat otomatis dari script bot. Setiap bot di-update (ganti harga, tambah perintah, naik versi), jalankan:

    node sync.js ../BOT_STORE_SEWA

(argumen = folder bot yang berisi `index.js`, `config.js`, `update.js`). Lalu upload ulang `data.js`.

- Harga & kontak: dari `config.js` bot (`HARGA_SEWA`, `KONTAK_OWNER`, `NOMOR_BOT`, `TRIAL_HARI`)
- Perintah: dari `MENUS` di `index.js` (menu owner tidak ditampilkan di web)
- Tema di demo chat: dari `THEMES` di `index.js`, jadi tampilannya sama persis dengan hasil `.list`
- Update: dari `update.js`

Catatan: harga yang diubah lewat chat (`.setharga`) tersimpan di `db.json`, bukan `config.js`, jadi web hanya membaca harga dari `config.js`.

## Halaman panduan (`panduan.html`)
Isi PDF panduan penyewa dipindah jadi halaman web: 13 bab, daftar isi yang ikut menggulir, pencarian (tekan `/`), tombol **Salin** di tiap perintah,
checklist setting toko yang tersimpan di browser, dan pratinjau gaya list dari `THEMES`.

- File: `panduan.html`, `panduan.css`, `panduan.js` (memakai `poly.css`, `style.css`, `alive.css`, `data.js`, `status.js` yang sama dengan beranda).
- Harga sewa, nomor, kontak admin, versi bot, dan kata-kata bawaan transaksi dibaca dari `data.js`, jadi ikut berubah saat `sync.js` dijalankan.
- Teks bab ada langsung di `panduan.html`. Ubah teksnya di sana kalau panduan berubah (perintah baru, harga bukan dari `data.js`, dll).
- Kelas `g-*` didaftarkan di daftar resep lowpoly pada bagian atas `poly.css`.

## Admin data sewa (`admin.html`)
Halaman login + dashboard untuk mencatat pelanggan sewa: nama, nomor WA, grup, paket/durasi, tanggal mulai & berakhir, nominal, metode & status bayar, catatan.
Ada status otomatis (Aktif / Segera habis / Expired), tombol chat pengingat WhatsApp, perpanjang, edit, hapus, dan ekspor CSV.
Pilihan paket & harga diambil dari `data.js`, jadi ikut berubah saat `sync.js` dijalankan.

- **Mode demo** (default): `API_URL` di `admin-config.js` kosong. Login `admin` / `admin123`, data tersimpan di browser saja.
- **Sambung ke Google Sheets**: ikuti langkah di komentar atas `Code.gs`, lalu tempel URL Web App (`.../exec`) ke `API_URL`. Password disimpan di Script Properties Google, bukan di file website.
- **Pantau Chat (Live)**: lewat URL Apps Script yang sama, **tanpa port / Cloudflare**. Bot (v3.9.7+, `MONITOR_MODE: 'relay'`) menyetor chat ke Apps Script, web membaca dari sana. Setelah ganti `Code.gs`, wajib **Deploy → New version**.

## Tema tampilan (lowpoly kayu, mengikuti logo)
Seluruh situs dan halaman admin memakai gaya lowpoly kayu dari logo Cizzy Bot: sudut terpotong, garis tepi cokelat tebal, permukaan kayu berfaset, dan tepi section bergerigi.

- `poly.css` — pengaturan warna + resep gaya bersama (dipakai `index.html` dan `admin.html`). Warna ada di bagian atas (`--wood`, `--bark`, `--sky`, dst).
- `style.css` / `admin.css` — gaya halaman; bagian paling bawah tiap file adalah lapisan tema lowpoly.
- `logo.png`, `logo-sm.png`, `favicon.png`, `mascot.png` — logo dan maskot robot.
- `poly-cream.svg`, `poly-sand.svg`, `poly-wood.svg`, `poly-walnut.svg` — pola latar lowpoly.

Cara menyetel tampilan: ubah `--cs` (besar potongan sudut), `--bw` (tebal garis tepi), `--slab` (tebal "papan" bawah) pada elemen yang diinginkan, atau `--jh` untuk tinggi gerigi antar-section.
