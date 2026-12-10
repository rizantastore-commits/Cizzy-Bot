/* DIBUAT OTOMATIS oleh sync.js dari script bot v3.9.6 — jangan edit manual */
const BOT = {
 "tpl": {
  "proses": "*「 TRANSAKSI PROSES 」*\n\n🧾 ID      : {id}\n📦 Pesanan : {pesanan}\n👤 Pembeli : {pembeli}\n🕒 Waktu   : {waktu}\n\n⏳ Pesanan sedang diproses, mohon ditunggu ya kak.",
  "done": "*「 TRANSAKSI BERHASIL 」*\n\n🧾 ID      : {id}\n📦 Pesanan : {pesanan}\n👤 Pembeli : {pembeli}\n💰 Nominal : {nominal}\n📝 Catatan : {catatan}\n🕒 Waktu   : {waktu}\n\n✅ Pesanan selesai. Terima kasih sudah order di {toko}!"
 },
 "nama": "Cizzy Bot",
 "nomor": "6285187893563",
 "trial": 0,
 "owner": [
  "628979420338",
  "6287891310187"
 ],
 "harga": [
  [
   "7 hari",
   "Rp 3.000"
  ],
  [
   "30 hari",
   "Rp 7.000"
  ]
 ],
 "versi": "3.9.6",
 "tanggal": "9 Des 2026",
 "baru": [
  [
   "Backup media jadi 1 zip",
   "gambar custom (.setpay / .setlistimg) tidak lagi dikirim satu-satu. Sekarang cukup 2 file: db-backup-*.json + media-backup-*.zip. Restore: balas masing-masing file dengan .restore"
  ]
 ],
 "ubah": [
  "Tulisan \"• .harga <no>\" di bawah .list dihapus supaya member tidak salah paham (cukup ketik nama produk atau .order <produk>)"
 ],
 "perbaikan": [],
 "fitur": [
  "🛍️ Katalog produk otomatis (ketik nama produk → rincian muncul)",
  "🗂️ Kategori & nomor urut produk yang rapi",
  "🛒 Member bisa *.order*, admin langsung ditag",
  "🧾 Transaksi *.p* (proses) • *.d* (done) • *.batal* + ID transaksi",
  "✏️ Kata-kata proses/done bebas diubah sesuai gaya tokomu",
  "📊 Rekap omset harian & bulanan + riwayat transaksi",
  "📦 Stok, promo, info pembayaran (QRIS), aturan grup",
  "👋 Welcome & bye otomatis",
  "🛡️ Anti link lengkap • anti media • anti hapus/edit • anti spam, dll + sistem peringatan",
  "🖼️ Gambar di tiap produk",
  "👥 Tag all, hidetag, kick, promote, buka/tutup grup",
  "🎨 Buat stiker dari gambar / video / gif (*.s*) • stiker → gambar (*.toimg*)",
  "✍️ Stiker teks custom: *.brat* *.bratgreen* *.bratdark* *.ttp* *.attp* (warna bebas: nama / #hex / rgb / pelangi)",
  "🎉 Menu Fun & Downloader: YouTube, TikTok, IG, FB, Twitter/X, Spotify, Pinterest & GitHub (*.menu fun*)",
  "📴 Mode *slow respon* (*.slr*) & *AFK* — bot bantu jawab saat admin di-tag",
  "🕘 Jadwal buka-tutup grup otomatis • 🏆 Top buyer"
 ],
 "menus": {
  "member": [
   "🛍️",
   "MEMBER",
   [
    [
     "list • list <kategori>  (.l)",
     "katalog semua produk / satu kategori saja"
    ],
    [
     "<nama produk>",
     "rincian & harga"
    ],
    [
     ".harga <nama/no>  (.hrg)",
     "cari produk"
    ],
    [
     ".order <produk>  (.od)",
     "pesan, admin langsung ditag"
    ],
    [
     "stok",
     "cek ketersediaan"
    ],
    [
     "pay",
     "info pembayaran"
    ],
    [
     "rules",
     "aturan grup"
    ],
    [
     ".listadmin",
     "daftar admin"
    ],
    [
     ".s (reply/kirim gambar, video, gif)",
     "buat stiker • tambah: crop / pack|author"
    ],
    [
     ".toimg (reply stiker)",
     "ubah stiker jadi gambar"
    ],
    [
     ".brat • .bratgreen • .bratdark <teks>",
     "✍️ stiker teks gaya brat • warna custom: .brat teks | #ff0066"
    ],
    [
     ".ttp • .attp <teks | warna>",
     "✍️ stiker teks berwarna / pelangi berkedip (.attp = animasi)"
    ],
    [
     ".menu fun  (.fun)",
     "🎉 menu downloader & hiburan (YouTube, TikTok, IG, FB, Spotify, dll)"
    ],
    [
     ".afk <alasan>",
     "tandai kamu lagi pergi (bot bantu jawab saat di-tag)"
    ],
    [
     ".resi KODE  (.sisa)",
     "🔎 cek sisa durasi langganan (wajib di grup)"
    ],
    [
     "panduan  (.panduan)",
     "📖 kirim panduan lengkap bot dalam bentuk PDF"
    ],
    [
     ".changelog",
     "catatan update bot terbaru"
    ],
    [
     ".info • .sewa • .ping",
     "info grup / sewa / bot"
    ],
    [
     ".owner • .help",
     "kontak owner / info bot"
    ]
   ]
  ],
  "fun": [
   "🎉",
   "FUN & DOWNLOADER",
   [
    [
     ".play <judul>",
     "cari & unduh audio YouTube (mp3)"
    ],
    [
     ".playvid <judul>",
     "cari & unduh video YouTube (mp4)"
    ],
    [
     ".ytmp3 <link>",
     "unduh audio dari link YouTube"
    ],
    [
     ".ytmp4 <link>",
     "unduh video dari link YouTube"
    ],
    [
     ".yts <judul>  (.ytsearch)",
     "cari video YouTube"
    ],
    [
     ".tt <link>  (.tiktok)",
     "unduh video TikTok tanpa watermark"
    ],
    [
     ".ttmp3 <link>  (.tiktokmp3)",
     "unduh audio dari link TikTok"
    ],
    [
     ".ttslide <link>  (.tiktokslide)",
     "unduh foto slide TikTok (maks. 4)"
    ],
    [
     ".ttsearch <kata>  (.tts)",
     "cari & kirim video TikTok"
    ],
    [
     ".ig <link>  (.instagram)",
     "unduh foto / video Instagram"
    ],
    [
     ".igfoto <link>  (.instagramfoto)",
     "unduh foto Instagram (maks. 4)"
    ],
    [
     ".fb <link>  (.facebook)",
     "unduh video Facebook"
    ],
    [
     ".tw <link>  (.twitter)",
     "unduh video Twitter / X"
    ],
    [
     ".spotify <judul>",
     "cari lagu di Spotify"
    ],
    [
     ".sdl <link>  (.spotifydl)",
     "unduh audio lagu Spotify"
    ],
    [
     ".pin <kata>  (.pinterest)",
     "cari & kirim gambar Pinterest"
    ],
    [
     ".git <link repo>",
     "unduh repositori GitHub (.zip)"
    ]
   ]
  ],
  "toko": [
   "🏪",
   "ADMIN • TOKO",
   [
    [
     ".kelola  (di chat pribadi bot)",
     "edit toko tanpa spam di grup"
    ],
    [
     ".pesan • .panduan pesan",
     "ubah semua pesan bot: welcome, left, proses, done, open, dll"
    ],
    [
     ".addlist nama|rincian  (.a)",
     "tambah produk (boleh reply teks, boleh + gambar)"
    ],
    [
     ".setimg nama • .delimg nama",
     "pasang / hapus gambar produk (kirim / reply gambar)"
    ],
    [
     ".addwd nama|isi • .delwd nama",
     "📝 simpan / hapus wording jualan (boleh + gambar)"
    ],
    [
     ".wd • .wd <nama / no>",
     "lihat daftar / kirim wording tersimpan"
    ],
    [
     ".editlist nama|rincian  (.el)",
     "ubah rincian"
    ],
    [
     ".renamelist lama|baru",
     "ganti nama produk"
    ],
    [
     ".dellist nama  (.dl)",
     "hapus produk"
    ],
    [
     ".setkat nama|kategori",
     "kelompokkan produk (boleh banyak: a, b|kat)"
    ],
    [
     ".delkat nama",
     "lepas dari kategori"
    ],
    [
     ".setstok nama|jumlah",
     "atur stok"
    ],
    [
     ".kosong nama • .ready nama  (.ko • .rd)",
     "tandai kosong / ready"
    ],
    [
     ".setnama teks",
     "nama toko (reset = balik awal)"
    ],
    [
     ".setpromo teks • .delpromo",
     "promo di atas list"
    ],
    [
     ".setnote teks",
     "catatan di bawah list (off = hapus • reset = balik awal)"
    ],
    [
     ".setheader teks • .delheader",
     "kata sambutan di list"
    ],
    [
     ".setpay teks",
     "info bayar (+ gambar QRIS)"
    ],
    [
     ".delpayimg",
     "hapus gambar pay"
    ],
    [
     ".setrules teks",
     "aturan grup"
    ],
    [
     ".tampilan  (.atur)",
     "🎨 MENU ANGKA atur tampilan list — mulai dari sini!"
    ],
    [
     ".tampilan undo • redo",
     "↩️ batalkan / ulangi perubahan (sampai 10 langkah)"
    ],
    [
     ".tampilan reset",
     "🧹 kembali ke bawaan: gaya / tulisan / label / gambar / semua"
    ],
    [
     ".tampilan bantuan",
     "📖 panduan lengkap bahasa awam"
    ],
    [
     ".tampilan gaya • .tampilan lihat",
     "gaya siap pakai / intip hasil"
    ],
    [
     ".tema • .tema <no>",
     "ganti tema tampilan list (6 bawaan + Kustom)"
    ],
    [
     ".tema lihat <no>",
     "intip tema sebelum dipasang"
    ],
    [
     ".tampilan kode • .tampilan pakai <kode>",
     "bagikan / pindahkan desain"
    ],
    [
     ".galeri • .galeri <no>",
     "desain siap pakai dari owner"
    ],
    [
     ".label nama|🔥 laris • .dellabel nama",
     "label di samping nama produk"
    ],
    [
     ".setlistimg • .dellistimg",
     "gambar list (kirim / reply gambar)"
    ]
   ]
  ],
  "transaksi": [
   "🧾",
   "ADMIN • TRANSAKSI",
   [
    [
     ".nota produk durasi harga  (.inv)",
     "🧾 reply/tag pembeli → buat nota + kode resi"
    ],
    [
     ".listnota • .delnota KODE",
     "daftar nota (aktif/habis/semua) • hapus nota"
    ],
    [
     ".perpanjang KODE 7  (.pj)",
     "tambah durasi nota"
    ],
    [
     ".p  (atau .proses)",
     "reply pesanan → sedang diproses"
    ],
    [
     ".d  (atau .done)",
     "reply pesanan → transaksi berhasil"
    ],
    [
     ".batal  (atau .b)",
     "reply pesanan → dibatalkan"
    ],
    [
     ".d 25000 via dana",
     "nominal & catatan opsional (masuk rekap)"
    ],
    [
     ".rekap  (.rk)",
     "omset hari ini / bulan ini"
    ],
    [
     ".topbuyer",
     "pembeli paling sering belanja"
    ],
    [
     ".riwayat",
     "10 transaksi terakhir"
    ],
    [
     ".refund 25000 30 pakai 10",
     "kalkulator refund (harga, masa aktif, hari terpakai/sisa, fee)"
    ],
    [
     ".bl @user alasan • .unbl @user",
     "blacklist pembeli (penipu / tukang batal), admin diberi peringatan saat .order"
    ],
    [
     ".listbl",
     "daftar blacklist toko ini"
    ],
    [
     ".resetrekap",
     "kosongkan riwayat & rekap"
    ],
    [
     ".tpl",
     "lihat template & daftar variabel"
    ],
    [
     ".setproses • .setdone • .setbatal",
     "ubah kata-kata template"
    ],
    [
     ".resettpl proses|done|batal|all",
     "kembalikan ke bawaan"
    ]
   ]
  ],
  "grup": [
   "👥",
   "ADMIN • GRUP",
   [
    [
     ".tagall teks  (.ta / .all)",
     "tag semua member"
    ],
    [
     ".hidetag teks  (.h / .ht)",
     "tag tanpa terlihat"
    ],
    [
     ".tagadmin teks  (.tadm)",
     "tag semua admin"
    ],
    [
     ".kick • .promote • .demote @user  (.k • .pr • .dm)",
     "kelola member"
    ],
    [
     ".open • .close  (.o • .c)",
     "buka / tutup chat grup"
    ],
    [
     ".setopen • .setclose teks",
     "ubah pesan buka / tutup"
    ],
    [
     ".linkgc • .revoke",
     "link grup / reset link"
    ],
    [
     ".del",
     "hapus pesan (reply)"
    ],
    [
     ".setnamagc • .setdesc",
     "ubah nama / deskripsi grup"
    ],
    [
     ".slr [durasi] alasan",
     "admin lagi pergi / slow respon (mis. .slr 2j makan)"
    ],
    [
     ".slr off • .slr list",
     "matikan status / lihat yang sedang slr"
    ],
    [
     ".jadwal 08:00-22:00",
     "grup otomatis buka & tutup (off = matikan)"
    ],
    [
     ".refresh",
     "muat ulang data admin & member"
    ]
   ]
  ],
  "otomatis": [
   "⚙️",
   "ADMIN • OTOMATIS",
   [
    [
     ".setting",
     "lihat semua status ON/OFF"
    ],
    [
     ".welcome on/off • .setwelcome teks",
     "sambutan member baru"
    ],
    [
     ".left on/off • .setleft teks",
     "pesan member keluar"
    ],
    [
     ".anti",
     "daftar semua fitur anti + status (menu: .menu anti)"
    ],
    [
     ".addtoxic • .deltoxic • .listtoxic",
     "kelola kata terlarang"
    ],
    [
     ".warn @user alasan  (.w)",
     "beri peringatan"
    ],
    [
     ".listwarn • .resetwarn @user",
     "cek / reset peringatan"
    ],
    [
     ".setmaxwarn 3",
     "batas warn sebelum dikick"
    ]
   ]
  ],
  "anti": [
   "🛡️",
   "ADMIN • ANTI",
   [
    [
     ".anti",
     "lihat semua status ON/OFF"
    ],
    [
     ".antilink on/off",
     "link grup"
    ],
    [
     ".antilinkch • .antilinkwa on/off",
     "link saluran • link wa.me"
    ],
    [
     ".antilinkall on/off",
     "semua link"
    ],
    [
     ".antimedia on/off",
     "sekaligus: foto, video, audio, dokumen, stiker"
    ],
    [
     ".antifoto • .antivideo • .antiaudio on/off",
     "per jenis media"
    ],
    [
     ".antidokumen • .antistiker • .antisekali on/off",
     "file • stiker • sekali lihat"
    ],
    [
     ".antikontak • .antipolling • .antilokasi on/off",
     "kontak • polling • lokasi"
    ],
    [
     ".antiforward • .antihidetag • .antitagsw on/off",
     "terusan • hidetag • tag status"
    ],
    [
     ".antibot • .antivirtex on/off",
     "bot lain • teks super panjang"
    ],
    [
     ".antitoxic • .antispam on/off",
     "kata kasar • spam"
    ],
    [
     ".antidelete • .antiedit on/off",
     "tampilkan pesan dihapus / diedit"
    ],
    [
     ".antiaksi warn|hapus|kick",
     "tindakan untuk pelanggar"
    ],
    [
     ".antisemua on/off",
     "nyalakan / matikan semuanya"
    ]
   ]
  ],
  "singkat": [
   "⚡",
   "SINGKATAN PERINTAH",
   [
    [
     ".h  .ht",
     "hidetag"
    ],
    [
     ".ta  .all • .tadm",
     "tagall • tagadmin"
    ],
    [
     ".k • .pr • .dm",
     "kick • promote • demote"
    ],
    [
     ".o • .c",
     "open • close grup"
    ],
    [
     ".lg • .rv",
     "linkgc • revoke"
    ],
    [
     ".sng • .sdc",
     "setnamagc • setdesc"
    ],
    [
     ".p • .d • .b",
     "proses • done • batal"
    ],
    [
     ".rk • .rw • .tb • .tp",
     "rekap • riwayat • topbuyer • tpl"
    ],
    [
     ".l • .hrg • .st • .od",
     "list • harga • stok • order"
    ],
    [
     ".m • .i",
     "menu • info"
    ],
    [
     ".a • .el • .dl • .rn",
     "addlist • editlist • dellist • renamelist"
    ],
    [
     ".sk • .dk",
     "setkat • delkat"
    ],
    [
     ".stk • .ko • .rd",
     "setstok • kosong • ready"
    ],
    [
     ".sn • .sp • .dp • .sh • .dh",
     "setnama • setpromo • delpromo • setheader • delheader"
    ],
    [
     ".si • .di • .sr • .lb",
     "setimg • delimg • setrules • label"
    ],
    [
     ".w • .lw • .rsw • .smw",
     "warn • listwarn • resetwarn • setmaxwarn"
    ],
    [
     ".sw • .sb",
     "setwelcome • setbye"
    ],
    [
     ".al • .at • .asp • .am • .aa • .asm",
     "antilink • antitoxic • antispam • antimedia • antiaksi • antisemua"
    ],
    [
     ".jd • .stg • .kl",
     "jadwal • setting • kelola"
    ],
    [
     ".inv • .ln • .dn • .pj",
     "nota • listnota • delnota • perpanjang"
    ],
    [
     ".sisa • .durasi",
     "resi (cek sisa durasi)"
    ],
    [
     ".wd • .aw • .dw",
     "wording • addwd • delwd"
    ],
    [
     ".s • .rf • .slr",
     "sticker • refund • slowrespon"
    ]
   ]
  ],
  "owner": [
   "👑",
   "OWNER BOT",
   [
    [
     ".anticall on/off",
     "penelepon bot otomatis diblokir"
    ],
    [
     ".listblock • .unblock <nomor>",
     "daftar & buka blokir penelepon"
    ],
    [
     ".join <link> <hari>",
     "bot masuk grup + sewa aktif"
    ],
    [
     ".addsewa <hari>",
     "aktifkan / perpanjang (ketik di grup)"
    ],
    [
     ".listsewa",
     "daftar penyewa & sisa hari"
    ],
    [
     ".extend <no> <hari>",
     "perpanjang sewa"
    ],
    [
     ".delsewa <no>",
     "hapus sewa, bot keluar"
    ],
    [
     ".bc <teks>",
     "broadcast ke semua grup aktif"
    ],
    [
     ".setgrupinfo • .setgrupinfo off",
     "jadikan grup ini grup info bot (ON/OFF & update)"
    ],
    [
     ".infobot <teks>",
     "kirim pengumuman ke grup info"
    ],
    [
     ".voteupdate fitur A|fitur B|...",
     "voting \"update apa yang dibutuhkan?\" di grup info"
    ],
    [
     ".buatvote Judul|opsi 1|opsi 2",
     "voting bebas di grup info"
    ],
    [
     ".hasilvote • .tutupvote",
     "intip hasil • tutup & umumkan hasil"
    ],
    [
     ".setharga • .resetharga",
     "harga sewa di teks .help"
    ],
    [
     ".sethelp <teks> • .resethelp",
     "teks promo .help"
    ],
    [
     ".adddesain nama|kode • .deldesain nama",
     "kelola galeri desain untuk penyewa (di grup: .adddesain nama = ambil desain grup itu)"
    ],
    [
     ".stats",
     "statistik bot"
    ],
    [
     ".backup",
     "kirim backup: file db + zip gambar (chat pribadi)"
    ],
    [
     ".restore",
     "balas file backup (db .json / media .zip) dgn .restore (chat pribadi)"
    ],
    [
     ".addowner • .delowner • .listowner",
     "kelola owner"
    ],
    [
     ".cekid",
     "cek ID yang terbaca bot"
    ]
   ]
  ]
 }
}
const mapFont = (s, lo, up) => [...String(s)].map(ch => {
  const c = ch.codePointAt(0)
  if (c >= 97 && c <= 122) return String.fromCodePoint(lo + c - 97)
  if (c >= 65 && c <= 90) return String.fromCodePoint(up + c - 65)
  return ch
}).join('')
const sans = s => mapFont(s, 0x1D5BA, 0x1D5A0)
const bold = s => mapFont(s, 0x1D5EE, 0x1D5D4)
const nomor2 = n => String(n).padStart(2, '0')
const THEMES = {
  default: {
    nama: 'Bawaan', ikon: '🛍️', desk: 'kotak lengkung ╭─❝ ❞ (tampilan awal)',
    head: v => [`╭─❝ 🛍️ ${bold(v.toko)} ❞`, ...v.sapa.map(l => '│ ' + l), '│', `│ 🎀 ${bold('date')} ꧇ ${v.tgl}`, ...(v.promo ? [`│ 🔥 ${bold('promo')} ꧇ ${v.promo}`] : []), '╰───────────────'].join('\n'),
    cat: (t, isCat, rows) => `╭─❝ ${isCat ? '📂 ' : '🏷️ '}${bold(t)} ❞\n${rows.map(r => `│ ${nomor2(r.no)} ▸ ${r.name.toUpperCase()}${r.kosong ? ' ❌' : ''}`).join('\n')}\n╰───────────────`,
    note: ls => ls.length ? `╭─❝ 🛒 ${bold('note')} ❞\n${ls.map(l => '│ ' + sans(l)).join('\n')}\n╰───────────────` : ''
  },
  minimal: {
    nama: 'Minimal', ikon: '▫️', desk: 'bersih & ringkas, tanpa garis',
    head: v => [`*${v.toko.toUpperCase()}*`, ...v.sapa.map(l => `_${l}_`), `📅 ${v.tgl}`, ...(v.promo ? [`🔥 Promo: ${v.promo}`] : [])].join('\n'),
    cat: (t, isCat, rows) => `*${isCat ? '📂 ' : ''}${t.toUpperCase()}*\n${rows.map(r => `${nomor2(r.no)}. ${r.name}${r.kosong ? ' (kosong)' : ''}`).join('\n')}`,
    note: ls => ls.length ? `_${ls.join(' • ')}_` : ''
  },
  kotak: {
    nama: 'Kotak', ikon: '🔲', desk: 'bingkai tegas ┏━┓',
    head: v => ['┏━━━━━━━━━━━━━━━━━', `┃ 🛍️ *${v.toko.toUpperCase()}*`, '┣━━━━━━━━━━━━━━━━━', ...v.sapa.map(l => '┃ ' + l), `┃ 📅 ${v.tgl}`, ...(v.promo ? [`┃ 🔥 ${v.promo}`] : []), '┗━━━━━━━━━━━━━━━━━'].join('\n'),
    cat: (t, isCat, rows) => `┏━「 ${isCat ? '📂 ' : ''}*${t.toUpperCase()}* 」\n${rows.map(r => `┃ ${nomor2(r.no)} ➤ ${r.name.toUpperCase()}${r.kosong ? ' ❌' : ''}`).join('\n')}\n┗━━━━━━━━━━━━━━━━━`,
    note: ls => ls.length ? `┏━「 📌 *NOTE* 」\n${ls.map(l => '┃ ' + l).join('\n')}\n┗━━━━━━━━━━━━━━━━━` : ''
  },
  elegan: {
    nama: 'Elegan', ikon: '✨', desk: 'garis ganda ═ dan ornamen ✦',
    head: v => [`✦ ═══════ *${v.toko.toUpperCase()}* ═══════ ✦`, ...v.sapa.map(l => `   ${l}`), `   📅 ${v.tgl}`, ...(v.promo ? [`   🔥 ${v.promo}`] : []), '✦ ═══════════════════ ✦'].join('\n'),
    cat: (t, isCat, rows) => `❖ *${t.toUpperCase()}* ❖\n${rows.map(r => `  ◈ ${nomor2(r.no)} • ${r.name.toUpperCase()}${r.kosong ? ' ✘' : ''}`).join('\n')}`,
    note: ls => ls.length ? `✧ *Catatan*\n${ls.map(l => '  ‣ ' + l).join('\n')}` : ''
  },
  kawaii: {
    nama: 'Kawaii', ikon: '🌸', desk: 'imut penuh bunga & pita',
    head: v => [`🌸 ʚ *${v.toko}* ɞ 🌸`, ...v.sapa.map(l => `🎀 ${l}`), `🗓️ ${v.tgl}`, ...(v.promo ? [`💖 promo: ${v.promo}`] : []), '･ﾟ✧･ﾟ✧･ﾟ✧･ﾟ✧･ﾟ✧'].join('\n'),
    cat: (t, isCat, rows) => `✿ ${isCat ? '🍓 ' : '🍰 '}*${t}* ✿\n${rows.map(r => `🎀 ${nomor2(r.no)} ✿ ${r.name}${r.kosong ? ' 🥺' : ''}`).join('\n')}\n･ﾟ✧･ﾟ✧･ﾟ✧･ﾟ✧･ﾟ✧`,
    note: ls => ls.length ? `🛒 *note*\n${ls.map(l => '💌 ' + l).join('\n')}` : ''
  },
  retro: {
    nama: 'Retro', ikon: '💾', desk: 'gaya terminal [01] >>',
    head: v => [`>> *${v.toko.toUpperCase()}* <<`, '━━━━━━━━━━━━━━━━━━', ...v.sapa, `[DATE] ${v.tgl}`, ...(v.promo ? [`[PROMO] ${v.promo}`] : []), '━━━━━━━━━━━━━━━━━━'].join('\n'),
    cat: (t, isCat, rows) => `# ${t.toUpperCase()}\n${rows.map(r => `[${nomor2(r.no)}] ${r.name.toUpperCase()}${r.kosong ? ' [X]' : ''}`).join('\n')}`,
    note: ls => ls.length ? `# NOTE\n${ls.map(l => '> ' + l).join('\n')}` : ''
  }
}

const TEMA = THEMES
