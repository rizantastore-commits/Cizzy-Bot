/**
 * Backend admin Cizzy Bot — Google Apps Script + Google Sheets.
 *
 * CARA PASANG / UPDATE:
 * 1. Google Sheets > Extensions > Apps Script. Hapus isi lama, tempel semua kode ini.
 * 2. Project Settings > Script Properties: ADMIN_USER (default "admin") dan ADMIN_PASSWORD (WAJIB).
 * 3. Jalankan fungsi setup() sekali. Sheet "Sewa", "Keluar", "Pengingat", "Testimoni" dibuat otomatis.
 * 4. Deploy > Manage deployments > edit > Version: New version (Execute as: Me, Who has access: Anyone).
 *
 * STATUS BOT: Script Properties > tambah BOT_KEY (sama dengan WEB_API_KEY di config.js bot). Bot mengirim denyut tiap ±2 menit.
 *
 * PANTAU CHAT (LIVE) TANPA PORT: bot setor chat ke sini (aksi monSync), web admin membaca dari sini (monChats)
 * dan menitip perintah (monCmd). Tidak perlu port, Cloudflare, atau domain. Cukup BOT_KEY di atas.
 *
 * SATU AKUN UNTUK DUA OWNER: tiap login dapat token sendiri, jadi Owner A dan B bisa masuk bersamaan.
 * Token berlaku 30 hari (ditandatangani HMAC, tanpa disimpan di server). Mau paksa semua perangkat keluar?
 * Ubah Script Property SESSION_VER (misal jadi 2) atau ganti password.
 */
const TOKEN_DAYS = 30, MAX_FAILS = 8
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const S = (v, max) => String(v == null ? '' : v).trim().slice(0, max)
const TB = {
  sewa: { sheet: 'Sewa', head: ['id', 'nama', 'nomor', 'grup', 'durasi', 'mulai', 'berakhir', 'nominal', 'metode', 'status_bayar', 'catatan', 'dibuat'], date: ['mulai', 'berakhir'], num: ['durasi', 'nominal'], clean: cleanSewa_ },
  keluar: { sheet: 'Keluar', head: ['id', 'tanggal', 'kategori', 'keterangan', 'nominal', 'metode', 'oleh', 'dibuat'], date: ['tanggal'], num: ['nominal'], clean: cleanKeluar_ },
  testi: { sheet: 'Testimoni', head: ['id', 'nama', 'grup', 'bintang', 'isi', 'status', 'dibuat'], date: [], num: ['bintang'], clean: cleanTesti_ },
  ingat: { sheet: 'Pengingat', head: ['id', 'nama', 'jenis', 'tempo', 'siklus', 'biaya', 'ingatkan', 'catatan', 'dibuat'], date: ['tempo'], num: ['siklus', 'biaya', 'ingatkan'], clean: cleanIngat_ }
}

function setup() { Object.keys(TB).forEach(k => sheet_(TB[k])); Logger.log(PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD') ? 'Setup selesai.' : 'Setup selesai. ISI ADMIN_PASSWORD di Script Properties.') }

function sheet_(tb) {
  const ss = SpreadsheetApp.getActiveSpreadsheet()
  let sh = ss.getSheetByName(tb.sheet)
  if (sh) return sh
  sh = ss.insertSheet(tb.sheet)
  sh.getRange(1, 1, 1, tb.head.length).setValues([tb.head]).setFontWeight('bold').setBackground('#0e2f33').setFontColor('#ffffff')
  sh.setFrozenRows(1)
  tb.head.forEach((h, i) => sh.getRange(2, i + 1, Math.max(sh.getMaxRows() - 1, 1), 1).setNumberFormat(tb.num.indexOf(h) >= 0 ? '#,##0' : '@'))   // teks: nomor WA tidak hilang angka 0/62
  sh.autoResizeColumns(1, tb.head.length)
  return sh
}

function doGet() { return ContentService.createTextOutput('Cizzy Bot admin API aktif.') }
function doPost(e) {
  let out
  try { out = route_(JSON.parse((e && e.postData && e.postData.contents) || '{}')) }
  catch (err) { out = { ok: false, error: String(err.message || err), code: err.code || '' } }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON)
}
function fail_(msg, code) { const e = new Error(msg); e.code = code || ''; return e }

function route_(req) {
  const a = req.action, d = req.data || {}
  if (a === 'login') return login_(d)
  if (a === 'testiList') return { ok: true, rows: readAll_(TB.testi).filter(r => r.status === 'Tampil').reverse().slice(0, 24).map(r => ({ nama: r.nama, grup: r.grup, bintang: r.bintang, isi: r.isi, dibuat: r.dibuat })) }
  if (a === 'testiAdd') return testiAdd_(d)
  if (a === 'botPing') return botPing_(req)   // dipanggil bot (pakai BOT_KEY)
  if (a === 'botStatus') return botStatus_()  // publik: lencana status di website
  if (a === 'monSync') return monSync_(req)   // dipanggil bot (pakai BOT_KEY): setor chat + ambil perintah
  if (!tokOk_(req.token)) throw fail_('Sesi habis, silakan masuk lagi.', 'auth')
  if (a === 'monChats') return monChats_(d)   // admin web: baca chat
  if (a === 'monCmd') return monCmd_(d)       // admin web: titip perintah ke bot
  if (a === 'list') return { ok: true, rows: readAll_(TB.sewa), keluar: readAll_(TB.keluar), ingat: readAll_(TB.ingat), testi: readAll_(TB.testi), settings: getSettings_() }
  const tb = TB[req.t || 'sewa']
  if (!tb) throw fail_('Tabel tidak dikenal.')
  const lock = LockService.getScriptLock(); lock.waitLock(10000)
  try {
    if (a === 'add') return add_(tb, d)
    if (a === 'update') return update_(tb, d)
    if (a === 'delete') return remove_(tb, d)
    if (a === 'saveSettings') return saveSettings_(d)
  } finally { lock.releaseLock() }
  throw fail_('Aksi tidak dikenal.')
}

/* ---------- login: token HMAC 30 hari, banyak perangkat sekaligus ---------- */
function props_() { return PropertiesService.getScriptProperties() }
function secret_() { const p = props_(); let s = p.getProperty('TOKEN_SECRET'); if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); p.setProperty('TOKEN_SECRET', s) } return s + (p.getProperty('ADMIN_PASSWORD') || '') }
function sign_(m) { return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(m, secret_())) }
function ver_() { return props_().getProperty('SESSION_VER') || '1' }
function tokOk_(t) {
  t = String(t || ''); const i = t.lastIndexOf('.'); if (i < 0) return false
  const m = t.slice(0, i), p = m.split('.')
  return sign_(m) === t.slice(i + 1) && Number(p[0]) > Date.now() && p[1] === ver_()
}
function login_(d) {
  const cache = CacheService.getScriptCache(), p = props_(), fails = Number(cache.get('fails') || 0)
  if (fails >= MAX_FAILS) throw fail_('Terlalu banyak percobaan gagal. Coba lagi 5 menit lagi.')
  const user = p.getProperty('ADMIN_USER') || 'admin', pass = p.getProperty('ADMIN_PASSWORD')
  if (!pass) throw fail_('ADMIN_PASSWORD belum diatur di Script Properties.')
  if (String(d.user || '').trim() === user && String(d.pass || '') === pass) {
    cache.remove('fails')
    const m = (Date.now() + TOKEN_DAYS * 864e5) + '.' + ver_() + '.' + Utilities.getUuid().slice(0, 8)
    return { ok: true, token: m + '.' + sign_(m) }
  }
  cache.put('fails', String(fails + 1), 300)
  throw fail_('Username atau password salah.')
}

/* ---------- CRUD umum (sewa, pengeluaran, pengingat) ---------- */
function fromRow_(tb, arr) {
  const tz = Session.getScriptTimeZone(), o = {}
  tb.head.forEach((h, i) => {
    let v = arr[i]
    if (v instanceof Date) v = Utilities.formatDate(v, tz, tb.date.indexOf(h) >= 0 ? 'yyyy-MM-dd' : "yyyy-MM-dd'T'HH:mm:ss")
    o[h] = tb.num.indexOf(h) >= 0 ? Number(v) || 0 : String(v == null ? '' : v)
  })
  return o
}
function readAll_(tb) {
  const sh = sheet_(tb), n = sh.getLastRow() - 1
  if (n < 1) return []
  return sh.getRange(2, 1, n, tb.head.length).getValues().map(r => fromRow_(tb, r)).filter(r => r.id)
}
function findRow_(sh, id) {
  const n = sh.getLastRow() - 1
  if (n < 1) throw fail_('Data tidak ditemukan.')
  const ids = sh.getRange(2, 1, n, 1).getValues()
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 2
  throw fail_('Data tidak ditemukan.')
}
function add_(tb, d) {
  const r = tb.clean(d); r.id = Utilities.getUuid().slice(0, 8); r.dibuat = new Date().toISOString()
  sheet_(tb).appendRow(tb.head.map(h => r[h] == null ? '' : r[h]))
  return { ok: true, row: r }
}
function update_(tb, d) {
  const sh = sheet_(tb), row = findRow_(sh, d.id), old = fromRow_(tb, sh.getRange(row, 1, 1, tb.head.length).getValues()[0])
  const r = tb.clean(Object.assign({}, old, d)); r.id = old.id; r.dibuat = old.dibuat
  sh.getRange(row, 1, 1, tb.head.length).setValues([tb.head.map(h => r[h] == null ? '' : r[h])])
  return { ok: true, row: r }
}
function remove_(tb, d) { const sh = sheet_(tb); sh.deleteRow(findRow_(sh, d.id)); return { ok: true } }

function cleanSewa_(d) {
  const r = {
    nama: S(d.nama, 100), nomor: String(d.nomor || '').replace(/\D/g, ''), grup: S(d.grup, 100),
    durasi: Math.round(Number(d.durasi)), mulai: S(d.mulai, 10), berakhir: S(d.berakhir, 10),
    nominal: Math.max(0, Math.round(Number(d.nominal) || 0)), metode: S(d.metode, 30),
    status_bayar: d.status_bayar === 'Lunas' ? 'Lunas' : 'Belum lunas', catatan: S(d.catatan, 300)
  }
  if (!r.nama) throw fail_('Nama pelanggan wajib diisi.')
  if (r.nomor.length < 9 || r.nomor.length > 16) throw fail_('Nomor WhatsApp tidak valid.')
  if (!(r.durasi > 0 && r.durasi <= 3650)) throw fail_('Durasi tidak valid.')
  if (!DATE_RE.test(r.mulai) || !DATE_RE.test(r.berakhir) || r.berakhir < r.mulai) throw fail_('Tanggal tidak valid.')
  return r
}
function cleanKeluar_(d) {
  const r = { tanggal: S(d.tanggal, 10), kategori: S(d.kategori, 40) || 'Lainnya', keterangan: S(d.keterangan, 200), nominal: Math.round(Number(d.nominal) || 0), metode: S(d.metode, 30), oleh: S(d.oleh, 40) }
  if (!DATE_RE.test(r.tanggal)) throw fail_('Tanggal tidak valid.')
  if (!(r.nominal > 0)) throw fail_('Nominal pengeluaran wajib diisi.')
  return r
}
function cleanIngat_(d) {
  const r = { nama: S(d.nama, 100), jenis: S(d.jenis, 40) || 'Lainnya', tempo: S(d.tempo, 10), siklus: Math.round(Number(d.siklus)) || 30, biaya: Math.max(0, Math.round(Number(d.biaya) || 0)), ingatkan: Math.min(60, Math.max(0, Math.round(Number(d.ingatkan)) || 0)), catatan: S(d.catatan, 300) }
  if (!r.nama) throw fail_('Nama pengingat wajib diisi.')
  if (!DATE_RE.test(r.tempo)) throw fail_('Tanggal jatuh tempo tidak valid.')
  if (r.siklus < 1 || r.siklus > 3650) throw fail_('Siklus perpanjang tidak valid.')
  return r
}

/* Testimoni: publik boleh kirim (selalu "Menunggu"), baru tampil di web setelah admin setujui */
function testiAdd_(d) {
  if (d.web) return { ok: true }   // honeypot: bot spam
  const cache = CacheService.getScriptCache(), n = Number(cache.get('tn') || 0)
  if (n >= 10) throw fail_('Terlalu banyak kiriman. Coba lagi nanti ya.')
  const lock = LockService.getScriptLock(); lock.waitLock(10000)
  try { add_(TB.testi, { nama: d.nama, grup: d.grup, bintang: d.bintang, isi: d.isi, status: 'Menunggu' }); cache.put('tn', String(n + 1), 3600) } finally { lock.releaseLock() }
  return { ok: true }
}
function cleanTesti_(d) {
  const r = { nama: S(d.nama, 60), grup: S(d.grup, 100), bintang: Math.min(5, Math.max(1, Math.round(Number(d.bintang)) || 5)), isi: S(d.isi, 400), status: ['Tampil', 'Ditolak'].indexOf(d.status) >= 0 ? d.status : 'Menunggu' }
  if (!r.nama) throw fail_('Nama wajib diisi.')
  if (r.isi.length < 10) throw fail_('Testimoni minimal 10 karakter.')
  return r
}

/* Pengaturan (pesan pengingat WhatsApp, batas "segera habis") disimpan di Script Properties */
function getSettings_() { try { return JSON.parse(props_().getProperty('SETTINGS') || '{}') } catch (e) { return {} } }
function saveSettings_(d) {
  const x = { warn: Math.min(30, Math.max(1, Math.round(Number(d.warn)) || 3)), soon: S(d.soon, 600), expired: S(d.expired, 600) }
  if (!x.soon || !x.expired) throw fail_('Kedua pesan wajib diisi.')
  props_().setProperty('SETTINGS', JSON.stringify(x))
  return { ok: true, settings: x }
}

/* ---------- Status bot (lencana di website) ----------
   Bot kirim denyut -> disimpan di Script Properties (BOT_STATUS). Website membaca lewat aksi publik botStatus.
   Denyut lebih tua dari PING_STALE_MS dianggap OFFLINE (panel mati paksa / listrik mati tidak sempat lapor).
   Balasan botPing memuat "cmds" (kosong): jalur ini disiapkan untuk perintah dari web ke bot nanti. */
const PING_STALE_MS = 5 * 60 * 1000
function botPing_(req) {
  const want = props_().getProperty('BOT_KEY')
  if (!want) throw fail_('BOT_KEY belum diatur di Script Properties.')
  if (String(req.key || '') !== want) throw fail_('Kunci bot salah.')
  const d = req.data || {}
  const st = { online: d.online === true, since: Math.max(0, Number(d.since) || 0), ver: S(d.ver, 20), aktif: Math.max(0, Math.round(Number(d.aktif)) || 0), grup: Math.max(0, Math.round(Number(d.grup)) || 0), last: Date.now() }
  props_().setProperty('BOT_STATUS', JSON.stringify(st))
  return { ok: true, cmds: [] }
}
function botStatus_() {
  let st = {}
  try { st = JSON.parse(props_().getProperty('BOT_STATUS') || '{}') } catch (e) {}
  const fresh = !!st.last && Date.now() - st.last < PING_STALE_MS, on = !!(st.online && fresh)
  return { ok: true, online: on, since: on ? st.since || 0 : 0, last: st.last || 0, ver: st.ver || '', aktif: on ? st.aktif || 0 : 0 }
}

/* ---------- Pantau Chat (Live) lewat Apps Script — tanpa port ----------
   Data chat (gzip+base64 dari bot) disimpan di CacheService dalam potongan 90 KB.
   Antrean perintah & hasilnya juga di cache. Semua sementara (maks 6 jam), bot selalu setor ulang. */
const MON_TTL = 21600, MON_CHUNK = 90000, MON_CMD_MAX_MS = 3 * 60 * 1000
function monCache_() { return CacheService.getScriptCache() }
function monJson_(k, def) { try { const v = monCache_().get(k); return v ? JSON.parse(v) : def } catch (e) { return def } }

function monSync_(req) {
  const want = props_().getProperty('BOT_KEY')
  if (!want) throw fail_('BOT_KEY belum diatur di Script Properties.')
  if (String(req.key || '') !== want) throw fail_('Kunci bot salah.')
  const d = req.data || {}, c = monCache_(), now = Date.now()
  const lock = LockService.getScriptLock(); lock.waitLock(15000)
  try {
    // 1) simpan chat kiriman bot
    if (d.z) {
      const z = String(d.z), parts = {}, n = Math.ceil(z.length / MON_CHUNK)
      if (n > 20) throw fail_('Data chat terlalu besar.')
      for (let i = 0; i < n; i++) parts['mon_z' + i] = z.slice(i * MON_CHUNK, (i + 1) * MON_CHUNK)
      c.putAll(parts, MON_TTL)
      c.put('mon_meta', JSON.stringify({ ver: Number(d.ver) || 0, n: n, t: now }), MON_TTL)
    }
    // 2) catat hasil perintah sebelumnya
    let res = monJson_('mon_res', [])
    ;(Array.isArray(d.done) ? d.done : []).forEach(x => res.push({ id: S(x.id, 40), ok: !!x.ok, error: S(x.error, 300), t: now }))
    // 3) ambil antrean perintah; yang terlalu lama (bot sempat mati) dibatalkan
    const q = monJson_('mon_q', []), cmds = []
    q.forEach(x => { if (now - x.t > MON_CMD_MAX_MS) res.push({ id: x.id, ok: false, error: 'Bot tidak mengambil perintah dalam 3 menit (bot mati / belum update?).', t: now }); else cmds.push(x) })
    res = res.filter(x => now - x.t < 10 * 60000).slice(-50)
    c.put('mon_res', JSON.stringify(res), MON_TTL)
    c.remove('mon_q')
    c.put('mon_seen', JSON.stringify({ t: now, online: d.online === true }), MON_TTL)
    return { ok: true, watch: !!c.get('mon_watch'), need: !c.get('mon_meta'), cmds: cmds }
  } finally { lock.releaseLock() }
}

function monChats_(d) {
  const c = monCache_()
  c.put('mon_watch', '1', 30) // tanda admin sedang melihat -> bot setor lebih cepat
  const meta = monJson_('mon_meta', null), seen = monJson_('mon_seen', null), res = monJson_('mon_res', [])
  const out = { ok: true, ver: meta ? meta.ver : 0, t: meta ? meta.t : 0, now: Date.now(), seen: seen ? seen.t : 0, waOnline: !!(seen && seen.online), res: res }
  if (!meta || Number(d.ver) === meta.ver) { out.same = !!meta; return out }
  const keys = []; for (let i = 0; i < meta.n; i++) keys.push('mon_z' + i)
  const got = c.getAll(keys), z = keys.map(k => got[k] || '')
  if (z.some(x => !x)) { c.remove('mon_meta'); out.ver = 0; out.same = false; return out } // potongan hilang -> bot diminta setor ulang
  out.z = z.join('')
  return out
}

function monCmd_(d) {
  const type = ['send', 'clear', 'leave'].indexOf(d.type) >= 0 ? d.type : ''
  const jid = S(d.jid, 80), text = String(d.text == null ? '' : d.text).trim().slice(0, 4000)
  if (!type) throw fail_('Perintah tidak dikenal.')
  if (!/@(g\.us|s\.whatsapp\.net|lid)$/.test(jid)) throw fail_('jid tidak valid.')
  if (type === 'send' && !text) throw fail_('Pesan kosong.')
  const c = monCache_(), lock = LockService.getScriptLock(); lock.waitLock(15000)
  try {
    const q = monJson_('mon_q', [])
    if (q.length >= 30) throw fail_('Antrean perintah penuh, tunggu bot memproses dulu.')
    const id = Utilities.getUuid().slice(0, 12)
    q.push({ id: id, type: type, jid: jid, text: text, t: Date.now() })
    c.put('mon_q', JSON.stringify(q), MON_TTL)
    c.put('mon_watch', '1', 30)
    return { ok: true, id: id }
  } finally { lock.releaseLock() }
}
