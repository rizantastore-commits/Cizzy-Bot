// Sinkron data website dari script bot.  Pakai:  node sync.js ../BOT_STORE_SEWA   (folder yang berisi index.js & config.js bot)
// Hasilnya data.js — jalankan ulang setiap bot di-update (harga, perintah, tema, changelog ikut otomatis).
const fs = require('fs'), path = require('path'), vm = require('vm')
const dir = path.resolve(process.argv[2] || '../bot')
const cfg = require(path.join(dir, 'config.js')), upd = require(path.join(dir, 'update.js'))
const src = fs.readFileSync(path.join(dir, 'index.js'), 'utf8')
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('Tidak ketemu: ' + a); return src.slice(i, j) }
const menus = vm.runInNewContext('(' + cut('const MENUS = ', '\nconst renderMenu').replace('const MENUS = ', '') + ')')
const help = cut('*✨ FITUR UNGGULAN*', '*💰 HARGA SEWA*').split('\n').slice(1).map(s => s.trim()).filter(Boolean)
const themeCode = cut('const mapFont', 'const sans = ') + 'const sans = s => mapFont(s, 0x1D5BA, 0x1D5A0)\nconst bold = s => mapFont(s, 0x1D5EE, 0x1D5D4)\n' + cut('const nomor2', 'THEMES.custom')
const tplRaw = cut('const TPL_DEF = ', '\nconst ').replace('const TPL_DEF = ', '').trim()
const tpl = vm.runInNewContext('(' + tplRaw + ')')
const bot = {
  tpl: { proses: tpl.proses, done: tpl.done },
  nama: cfg.NAMA_BOT, nomor: cfg.NOMOR_BOT, trial: cfg.TRIAL_HARI || 0,
  owner: [...String(cfg.KONTAK_OWNER).matchAll(/wa\.me\/(\d+)/g)].map(m => m[1]),
  harga: (cfg.HARGA_SEWA || []).map(x => x.split(/\s*[—–-]\s*/)),
  versi: upd.versi, tanggal: upd.tanggal, baru: upd.baru || [], ubah: upd.ubah || [], perbaikan: upd.perbaikan || [],
  fitur: help, menus
}
fs.writeFileSync(path.join(__dirname, 'data.js'), '/* DIBUAT OTOMATIS oleh sync.js dari script bot v' + upd.versi + ' — jangan edit manual */\nconst BOT = ' + JSON.stringify(bot, null, 1) + '\n' + themeCode + '\nconst TEMA = THEMES\n')
console.log('OK: data.js dari bot v' + upd.versi + ' — ' + Object.values(menus).reduce((n, m) => n + m[2].length, 0) + ' perintah, ' + help.length + ' fitur')
