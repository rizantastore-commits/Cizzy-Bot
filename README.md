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

## Admin data sewa (`admin.html`)
Halaman login + dashboard untuk mencatat pelanggan sewa: nama, nomor WA, grup, paket/durasi, tanggal mulai & berakhir, nominal, metode & status bayar, catatan.
Ada status otomatis (Aktif / Segera habis / Expired), tombol chat pengingat WhatsApp, perpanjang, edit, hapus, dan ekspor CSV.
Pilihan paket & harga diambil dari `data.js`, jadi ikut berubah saat `sync.js` dijalankan.

- **Mode demo** (default): `API_URL` di `admin-config.js` kosong. Login `admin` / `admin123`, data tersimpan di browser saja.
- **Sambung ke Google Sheets**: ikuti langkah di komentar atas `Code.gs`, lalu tempel URL Web App (`.../exec`) ke `API_URL`. Password disimpan di Script Properties Google, bukan di file website.
- **Pantau Chat (Live)**: lewat URL Apps Script yang sama, **tanpa port / Cloudflare**. Bot (v3.9.7+, `MONITOR_MODE: 'relay'`) menyetor chat ke Apps Script, web membaca dari sana. Setelah ganti `Code.gs`, wajib **Deploy → New version**.
