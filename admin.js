/* Admin data sewa pelanggan.
   Backend = Google Apps Script + Google Sheets (Code.gs). Password dicek di server, bukan di file ini.
   Kalau API_URL di admin-config.js kosong, jalan di MODE DEMO (localStorage). */
(() => {
const $ = id => document.getElementById(id)
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const digits = s => String(s ?? '').replace(/\D/g, '')
const rp = n => 'Rp ' + Math.round(+n || 0).toLocaleString('id-ID')
const API = String((window.ADMIN_CONFIG || {}).API_URL || '').trim(), DEMO = !API
const HAS_BOT = typeof BOT !== 'undefined'
const BOTNAME = HAS_BOT ? BOT.nama : 'Cizzy Bot'
const PAKET = HAS_BOT ? BOT.harga.map(h => ({ hari: parseInt(digits(h[0])) || 0, harga: parseInt(digits(h[1])) || 0, label: h[0] + ' · ' + h[1] })) : []
const METODE = ['Dana', 'OVO', 'GoPay', 'ShopeePay', 'QRIS', 'Transfer bank', 'Tunai', 'Lainnya']
const DEF = {
  warn: 3,
  soon: 'Halo kak {nama}, sewa {bot} untuk grup {grup} akan berakhir pada {berakhir} ({sisa}). Mau diperpanjang kak? 🙏',
  expired: 'Halo kak {nama}, sewa {bot} untuk grup {grup} sudah berakhir sejak {berakhir}. Mau diperpanjang kak?'
}
let SET = { ...DEF }
const store = { get: k => { try { return localStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} }, del: k => { try { localStorage.removeItem(k) } catch (e) {} } }

/* ---------- tanggal (format yyyy-mm-dd, zona waktu lokal) ---------- */
const pad = n => String(n).padStart(2, '0')
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
const parse = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d) }
const today = () => iso(new Date())
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d) }
const diff = (a, b) => Math.round((parse(a) - parse(b)) / 864e5)
const validDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(parse(s))
const tgl = s => validDate(s) ? parse(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'
const normNomor = s => { let n = digits(s); if (n.startsWith('0')) n = '62' + n.slice(1); else if (n.startsWith('8')) n = '62' + n; return n }

function stat(r) {
  const left = diff(r.berakhir, today())
  if (left < 0) return { k: 'expired', t: 'Expired', d: Math.abs(left) + ' hari lalu', left }
  if (left === 0) return { k: 'segera', t: 'Habis hari ini', d: '', left }
  if (left <= SET.warn) return { k: 'segera', t: 'Segera habis', d: 'sisa ' + left + ' hari', left }
  return { k: 'aktif', t: 'Aktif', d: 'sisa ' + left + ' hari', left }
}

/* ---------- toast ---------- */
function say(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => t.classList.remove('on'), 2400) }

/* ---------- API (Google Apps Script) / demo ---------- */
let token = store.get('cz_tok') || ''
async function api(action, data, t) {
  if (DEMO) return demo(action, data, t)
  let j
  try {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, t, token, data }) })
    j = await r.json()
  } catch (e) { throw new Error('Tidak bisa terhubung ke server. Cek koneksi atau URL Web App.') }
  if (!j.ok) { if (j.code === 'auth' && action !== 'login') logout(true); throw new Error(j.error || 'Terjadi kesalahan') }
  return j
}

/* mode demo: data di localStorage, supaya UI bisa dicoba sebelum Sheets tersambung */
const DK = 'cz_demo_rows', dkey = t => t === 'sewa' ? DK : 'cz_demo_' + t
function demoRows(t) {
  try { const v = JSON.parse(localStorage.getItem(dkey(t))); if (Array.isArray(v)) return v } catch (e) {}
  const T = today(), id = () => 'd' + Math.random().toString(36).slice(2, 8), dibuat = new Date().toISOString()
  const mk = (nama, nomor, grup, durasi, off, nominal, metode, bayar) => { const mulai = addDays(T, off); return { id: id(), nama, nomor, grup, durasi, mulai, berakhir: addDays(mulai, durasi), nominal, metode, status_bayar: bayar, catatan: '', dibuat } }
  const ST = [{ id: 't1', nama: 'Rina', grup: 'Rina Store Official', bintang: 5, isi: 'Order masuk langsung ditag, nota rapi, rekap omset jalan sendiri. Hemat waktu banget buat jaga toko.', status: 'Tampil', dibuat: '2026-12-01T10:00:00' }, { id: 't2', nama: 'Budi', grup: 'Budi Premium Apps', bintang: 5, isi: 'Katalog otomatis bikin pembeli nggak nanya berulang. Anti link dan anti spamnya juga ampuh.', status: 'Tampil', dibuat: '2026-12-03T10:00:00' }, { id: 't3', nama: 'Sari', grup: 'Top Up Sari', bintang: 4, isi: 'Mudah dipakai, admin responsif kalau ada kendala. Harga sewanya masuk akal.', status: 'Tampil', dibuat: '2026-12-05T10:00:00' }, { id: 't4', nama: 'Andi', grup: 'Andi Shop', bintang: 5, isi: 'Baru coba seminggu sudah kerasa bedanya, transaksi jadi lebih tertata.', status: 'Menunggu', dibuat: '2026-12-09T10:00:00' }]
  const seed = t === 'sewa' ? [mk('Toko Rina', '6281234567890', 'Rina Store Official', 30, -10, 7000, 'Dana', 'Lunas'), mk('Budi Digital', '6285711112222', 'Budi Premium Apps', 7, -5, 3000, 'QRIS', 'Lunas'), mk('Sari Game', '6282233344455', 'Top Up Sari', 7, -12, 3000, 'GoPay', 'Belum lunas'), mk('Andi Shop', '6287788899900', 'Andi Shop Grup', 30, -2, 7000, 'Tunai', 'Lunas')]
    : t === 'testi' ? ST : t === 'ingat' ? [{ id: id(), nama: 'Panel bot Cizzy', jenis: 'Panel/Hosting', tempo: addDays(T, 2), siklus: 30, biaya: 15000, ingatkan: 3, catatan: 'Contoh pengingat', dibuat }]
    : [{ id: id(), tanggal: addDays(T, -3), kategori: 'Panel/Hosting', keterangan: 'Perpanjang panel', nominal: 15000, metode: 'Dana', oleh: 'Owner A', dibuat }]
  localStorage.setItem(dkey(t), JSON.stringify(seed)); return seed
}
function demo(action, d, t = 'sewa') {
  return new Promise((res, rej) => setTimeout(() => {
    try {
      if (action === 'login') return String(d.user).trim() === 'admin' && d.pass === 'admin123' ? res({ ok: true, token: 'demo' }) : rej(new Error('Username atau password salah. (Demo: admin / admin123)'))
      if (action === 'list') { let set = {}; try { set = JSON.parse(localStorage.getItem('cz_demo_set')) || {} } catch (e) {}; return res({ ok: true, rows: demoRows('sewa'), keluar: demoRows('keluar'), ingat: demoRows('ingat'), testi: demoRows('testi'), settings: set }) }
      if (action === 'saveSettings') { localStorage.setItem('cz_demo_set', JSON.stringify(d)); return res({ ok: true, settings: d }) }
      const rows = demoRows(t), put = r => localStorage.setItem(dkey(t), JSON.stringify(r))
      if (action === 'add') { const r = { ...d, id: 'd' + Math.random().toString(36).slice(2, 8), dibuat: new Date().toISOString() }; rows.push(r); put(rows); return res({ ok: true, row: r }) }
      if (action === 'update') { const i = rows.findIndex(x => x.id === d.id); if (i < 0) return rej(new Error('Data tidak ditemukan')); rows[i] = { ...rows[i], ...d }; put(rows); return res({ ok: true, row: rows[i] }) }
      if (action === 'delete') { put(rows.filter(x => x.id !== d.id)); return res({ ok: true }) }
      rej(new Error('Aksi tidak dikenal'))
    } catch (e) { rej(e) }
  }, 150))
}

/* ---------- login / logout ---------- */
const showLogin = () => { $('app').hidden = true; $('login').hidden = false }
function logout(expired) {
  stopWaPoll(); token = ''; store.del('cz_tok'); rows = []; keluar = []; ingat = []; testi = []; showLogin()
  if (expired) { const e = $('lerr'); e.textContent = 'Sesi habis, silakan masuk lagi.'; e.hidden = false }
}
$('ldemo').hidden = !DEMO
$('eye').onclick = () => { const p = $('lp'), show = p.type === 'password'; p.type = show ? 'text' : 'password'; $('eye').textContent = show ? 'Sembunyi' : 'Lihat'; $('eye').setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password') }
$('lf').onsubmit = async e => {
  e.preventDefault(); const err = $('lerr'), b = $('lbtn'); err.hidden = true; b.disabled = true; b.textContent = 'Memeriksa…'
  try { const j = await api('login', { user: $('lu').value, pass: $('lp').value }); token = j.token; store.set('cz_tok', token); store.set('cz_who', $('lw').value.trim()); $('lp').value = ''; await openApp() }
  catch (x) { err.textContent = x.message; err.hidden = false } finally { b.disabled = false; b.textContent = 'Masuk' }
}
$('bout').onclick = () => logout(false)

/* ---------- data & tampilan ---------- */
let rows = [], filter = 'semua', loaded = false
const FILTERS = [['semua', 'Semua', () => true], ['aktif', 'Aktif', r => stat(r).k === 'aktif'], ['segera', 'Segera habis', r => stat(r).k === 'segera'], ['expired', 'Expired', r => stat(r).k === 'expired'], ['belum', 'Belum lunas', r => r.status_bayar !== 'Lunas']]

async function load(quiet) {
  loaded = false; draw()
  try { const j = await api('list'); rows = (j.rows || []).map(r => ({ ...r, durasi: +r.durasi || 0, nominal: +r.nominal || 0, nomor: digits(r.nomor) })); testi = (j.testi || []).map(nrm); keluar = (j.keluar || []).map(nrm); ingat = (j.ingat || []).map(nrm); applySet(j.settings); loaded = true; draw(); if (!quiet) say('Data dimuat: ' + rows.length + ' pelanggan') }
  catch (x) { loaded = true; if (token) { draw(); say(x.message) } }
}
async function openApp() {
  $('login').hidden = true; $('app').hidden = false
  $('mode').textContent = (DEMO ? 'Demo' : 'Google Sheets') + (WHO() ? ' · ' + WHO() : ''); $('demoBan').hidden = !DEMO
  await load(true)
}

function draw() {
  drawKas(); drawKeluar(); drawIngat(); drawDue(); drawTesti(); drawTabs()
  $('fl').innerHTML = FILTERS.map(f => '<button type="button" data-f="' + f[0] + '" aria-pressed="' + (filter === f[0]) + '">' + f[1] + '<b>' + rows.filter(f[2]).length + '</b></button>').join('')

  const q = $('q').value.trim().toLowerCase(), qd = digits(q), pred = FILTERS.find(f => f[0] === filter)[2], so = $('so').value
  const list = rows.filter(pred).filter(r => !q || (r.nama + ' ' + r.grup).toLowerCase().includes(q) || (qd && r.nomor.includes(qd)))
  list.sort(so === 'nama' ? (a, b) => a.nama.localeCompare(b.nama, 'id') : so === 'baru' ? (a, b) => String(b.dibuat).localeCompare(String(a.dibuat)) : (a, b) => a.berakhir.localeCompare(b.berakhir))

  $('rows').innerHTML = list.map(r => {
    const s = stat(r), lunas = r.status_bayar === 'Lunas'
    return '<tr data-id="' + esc(r.id) + '">' +
      '<td data-l="Pelanggan"><b>' + esc(r.nama) + '</b><small>' + esc(r.grup || 'Tanpa nama grup') + '</small>' + (r.catatan ? '<small>“' + esc(r.catatan) + '”</small>' : '') + '</td>' +
      '<td data-l="Nomor WA"><a class="num" href="https://wa.me/' + esc(r.nomor) + '" target="_blank" rel="noopener">+' + esc(r.nomor) + '</a></td>' +
      '<td data-l="Paket">' + r.durasi + ' hari</td>' +
      '<td data-l="Masa sewa">' + tgl(r.mulai) + ' → <b>' + tgl(r.berakhir) + '</b></td>' +
      '<td data-l="Status"><span class="bd ' + s.k + '">' + s.t + '</span>' + (s.d ? '<small>' + s.d + '</small>' : '') + '</td>' +
      '<td data-l="Pembayaran" class="pay"><b>' + rp(r.nominal) + '</b>' + (r.metode ? '<small>' + esc(r.metode) + '</small>' : '') + '<span class="bd ' + (lunas ? 'ok' : 'no') + '">' + esc(r.status_bayar) + '</span></td>' +
      '<td class="ax"><a href="' + waLink(r) + '" target="_blank" rel="noopener" title="Chat pengingat via WhatsApp" aria-label="Chat ' + esc(r.nama) + ' lewat WhatsApp"><svg class="i" viewBox="0 0 24 24"><use href="#i-chat"/></svg></a>' +
      '<button type="button" data-a="ext" title="Perpanjang" aria-label="Perpanjang sewa ' + esc(r.nama) + '"><svg class="i" viewBox="0 0 24 24"><use href="#i-clock"/></svg></button>' +
      '<button type="button" data-a="edit" title="Edit" aria-label="Edit ' + esc(r.nama) + '"><svg class="i" viewBox="0 0 24 24"><use href="#i-edit"/></svg></button>' +
      '<button type="button" class="del" data-a="del" title="Hapus" aria-label="Hapus ' + esc(r.nama) + '"><svg class="i" viewBox="0 0 24 24"><use href="#i-trash"/></svg></button></td></tr>'
  }).join('')
  const em = $('empty'); em.hidden = !!list.length && loaded
  em.textContent = !loaded ? 'Memuat data…' : rows.length ? 'Tidak ada pelanggan yang cocok dengan pencarian atau filter ini.' : 'Belum ada data. Tekan “Tambah sewa” untuk mulai mencatat.'
  em.hidden = loaded && !!list.length
}

const sisaTxt = r => { const l = stat(r).left; return l < 0 ? Math.abs(l) + ' hari lalu' : l === 0 ? 'hari ini' : l + ' hari lagi' }
function fill(t, r) {
  const v = { nama: r.nama, grup: r.grup || 'grupmu', bot: BOTNAME, berakhir: tgl(r.berakhir), mulai: tgl(r.mulai), sisa: sisaTxt(r), paket: r.durasi + ' hari', nominal: rp(r.nominal) }
  return String(t).replace(/\{(\w+)\}/g, (m, k) => k in v ? v[k] : m)
}
function waLink(r) { return 'https://wa.me/' + esc(r.nomor) + '?text=' + encodeURIComponent(fill(stat(r).k === 'expired' ? SET.expired : SET.soon, r)) }
function applySet(x) { x = x || {}; SET = { warn: Math.min(30, Math.max(1, parseInt(x.warn) || DEF.warn)), soon: String(x.soon || DEF.soon), expired: String(x.expired || DEF.expired) } }

$('q').oninput = draw; $('so').onchange = draw
$('fl').onclick = e => { const b = e.target.closest('button'); if (!b) return; filter = b.dataset.f; draw() }
$('bref').onclick = () => load(false)

/* ---------- dialog helper ---------- */
document.querySelectorAll('dialog').forEach(d => {
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close() })
})
function seg(id, val) { const box = $(id); if (val !== undefined) box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === val)); return (box.querySelector('[aria-pressed=true]') || {}).dataset.v }
;['f-bayar', 'x-bayar'].forEach(id => $(id).onclick = e => { const b = e.target.closest('button'); if (b) seg(id, b.dataset.v) })
const opts = (sel, arr, first) => { sel.innerHTML = (first || '') + arr.map(a => '<option>' + esc(a) + '</option>').join('') }
opts($('f-metode'), METODE); opts($('x-metode'), METODE)
const paketOpts = '<option value="">Custom</option>' + PAKET.map((p, i) => '<option value="' + i + '">' + esc(p.label) + '</option>').join('')
$('f-paket').innerHTML = paketOpts; $('x-paket').innerHTML = paketOpts
async function busy(btn, label, fn) { const t = btn.textContent; btn.disabled = true; btn.textContent = label; try { await fn() } finally { btn.disabled = false; btn.textContent = t } }

/* ---------- tambah / edit ---------- */
let editing = null
function openForm(r) {
  editing = r || null; $('ferr').hidden = true; $('dt').textContent = r ? 'Edit data sewa' : 'Tambah sewa'
  $('f-nama').value = r ? r.nama : ''; $('f-nomor').value = r ? r.nomor : ''; $('f-grup').value = r ? r.grup : ''
  const dur = r ? r.durasi : (PAKET[0] ? PAKET[0].hari : 30), mulai = r ? r.mulai : today()
  $('f-durasi').value = dur; $('f-mulai').value = mulai; $('f-akhir').value = r ? r.berakhir : addDays(mulai, dur)
  $('f-nominal').value = r ? r.nominal : (PAKET[0] ? PAKET[0].harga : '')
  $('f-metode').value = r && METODE.includes(r.metode) ? r.metode : METODE[0]
  seg('f-bayar', r ? r.status_bayar : 'Lunas'); $('f-cat').value = r ? r.catatan : ''
  const pi = PAKET.findIndex(p => p.hari === dur && (!r || p.harga === r.nominal)); $('f-paket').value = r ? (pi >= 0 ? pi : '') : (PAKET[0] ? 0 : '')
  $('dlg').showModal(); $('f-nama').focus()
}
$('badd').onclick = () => openForm()
$('f-paket').onchange = () => { const p = PAKET[$('f-paket').value]; if (!p) return; $('f-durasi').value = p.hari; $('f-nominal').value = p.harga; syncAkhir() }
const syncAkhir = () => { const m = $('f-mulai').value, d = parseInt($('f-durasi').value); if (validDate(m) && d > 0) $('f-akhir').value = addDays(m, d) }
$('f-durasi').oninput = () => { $('f-paket').value = ''; syncAkhir() }
$('f-mulai').onchange = syncAkhir
$('f').onsubmit = async e => {
  e.preventDefault(); const er = $('ferr'); er.hidden = true
  const rec = { nama: $('f-nama').value.trim(), nomor: normNomor($('f-nomor').value), grup: $('f-grup').value.trim(), durasi: parseInt($('f-durasi').value), mulai: $('f-mulai').value, berakhir: $('f-akhir').value, nominal: parseInt($('f-nominal').value) || 0, metode: $('f-metode').value, status_bayar: seg('f-bayar'), catatan: $('f-cat').value.trim() }
  const bad = !rec.nama ? 'Nama pelanggan wajib diisi.' : rec.nomor.length < 9 || rec.nomor.length > 16 ? 'Nomor WhatsApp tidak valid (contoh: 0812xxxxxxx).' : !(rec.durasi > 0) ? 'Durasi minimal 1 hari.' : !validDate(rec.mulai) || !validDate(rec.berakhir) ? 'Tanggal mulai dan berakhir wajib diisi.' : rec.berakhir < rec.mulai ? 'Tanggal berakhir tidak boleh sebelum tanggal mulai.' : ''
  if (bad) { er.textContent = bad; er.hidden = false; return }
  await busy($('fs'), 'Menyimpan…', async () => {
    try {
      if (editing) { const j = await api('update', { ...rec, id: editing.id }); rows = rows.map(r => r.id === editing.id ? norm(j.row) : r) }
      else { const j = await api('add', rec); rows.push(norm(j.row)) }
      $('dlg').close(); draw(); say(editing ? 'Perubahan disimpan' : 'Sewa ditambahkan')
    } catch (x) { er.textContent = x.message; er.hidden = false }
  })
}
const norm = r => ({ ...r, durasi: +r.durasi || 0, nominal: +r.nominal || 0, nomor: digits(r.nomor) })

/* ---------- perpanjang ---------- */
let ext = null
function xBase() { return ext.berakhir > today() ? ext.berakhir : today() }
function xPrev() { const h = parseInt($('x-hari').value); $('xprev').textContent = h > 0 ? 'Berakhir baru: ' + tgl(addDays(xBase(), h)) + (ext.berakhir > today() ? ' (disambung dari tanggal berakhir saat ini)' : ' (dihitung mulai hari ini, karena sewa sudah berakhir)') : '' }
function openExt(r) {
  ext = r; $('xerr').hidden = true; $('xwho').textContent = r.nama + ' · berakhir ' + tgl(r.berakhir)
  const p = PAKET[0]; $('x-paket').value = p ? 0 : ''; $('x-hari').value = p ? p.hari : 30; $('x-nominal').value = p ? p.harga : ''
  $('x-metode').value = METODE.includes(r.metode) ? r.metode : METODE[0]; seg('x-bayar', 'Lunas'); xPrev(); $('dx').showModal()
}
$('x-paket').onchange = () => { const p = PAKET[$('x-paket').value]; if (!p) return; $('x-hari').value = p.hari; $('x-nominal').value = p.harga; xPrev() }
$('x-hari').oninput = () => { $('x-paket').value = ''; xPrev() }
$('fx').onsubmit = async e => {
  e.preventDefault(); const er = $('xerr'); er.hidden = true; const h = parseInt($('x-hari').value), n = parseInt($('x-nominal').value) || 0
  if (!(h > 0)) { er.textContent = 'Jumlah hari minimal 1.'; er.hidden = false; return }
  const bayar = seg('x-bayar'), awal = xBase(), baru = addDays(awal, h)
  const cat = [ext.catatan, 'Perpanjang +' + h + ' hari (' + tgl(today()) + ', ' + rp(n) + ', ' + bayar.toLowerCase() + ')'].filter(Boolean).join(' | ').slice(-300)
  const rec = { id: ext.id, durasi: ext.durasi + h, berakhir: baru, nominal: ext.nominal + n, metode: $('x-metode').value, status_bayar: ext.status_bayar !== 'Lunas' || bayar !== 'Lunas' ? 'Belum lunas' : 'Lunas', catatan: cat }
  await busy($('xs'), 'Menyimpan…', async () => {
    try { const j = await api('update', rec); rows = rows.map(r => r.id === ext.id ? norm(j.row) : r); $('dx').close(); draw(); say('Diperpanjang sampai ' + tgl(baru)) }
    catch (x) { er.textContent = x.message; er.hidden = false }
  })
}

/* ---------- hapus ---------- */
let pend = null
function ask(title, text, label, fn) { $('ddt').textContent = title; $('ddw').textContent = text; $('ds').textContent = label; pend = fn; $('dd').showModal() }
$('fd').onsubmit = async e => { e.preventDefault(); await busy($('ds'), 'Memproses…', async () => { try { await pend(); $('dd').close() } catch (x) { say(x.message) } }) }

$('rows').onclick = e => {
  const b = e.target.closest('button[data-a]'); if (!b) return
  const r = rows.find(x => x.id === b.closest('tr').dataset.id); if (!r) return
  if (b.dataset.a === 'edit') openForm(r)
  else if (b.dataset.a === 'ext') openExt(r)
  else ask('Hapus data ini?', r.nama + ' (+' + r.nomor + ') akan dihapus permanen dari data sewa.', 'Hapus', async () => { await api('delete', { id: r.id }); rows = rows.filter(x => x.id !== r.id); draw(); say('Data dihapus') })
}

/* ---------- pesan & pengaturan ---------- */
const TAGS = [['{nama}', 'nama pelanggan'], ['{grup}', 'nama grup'], ['{bot}', 'nama bot'], ['{berakhir}', 'tanggal berakhir'], ['{sisa}', 'sisa waktu'], ['{paket}', 'durasi paket'], ['{nominal}', 'nominal bayar'], ['{mulai}', 'tanggal mulai']]
$('s-chips').innerHTML = TAGS.map(t => '<button type="button" data-t="' + t[0] + '" title="' + t[1] + '">' + t[0] + '</button>').join('')
let lastTA = $('s-soon'); ;['s-soon', 's-exp'].forEach(id => { $(id).onfocus = () => lastTA = $(id); $(id).oninput = sPrev })
$('s-chips').onclick = e => { const b = e.target.closest('button'); if (!b) return; const t = lastTA, a = t.selectionStart ?? t.value.length, z = t.selectionEnd ?? a; t.setRangeText(b.dataset.t, a, z, 'end'); t.focus(); sPrev() }
function sPrev() {
  const t = today(), ex = { nama: 'Budi', grup: 'Budi Premium Apps', durasi: 30, nominal: 7000, mulai: addDays(t, -28) }
  $('s-prev').innerHTML = '<b>Contoh: akan berakhir</b>' + esc(fill($('s-soon').value, { ...ex, berakhir: addDays(t, 2) })) + '<b>Contoh: sudah berakhir</b>' + esc(fill($('s-exp').value, { ...ex, berakhir: addDays(t, -5) }))
}
$('bset').onclick = () => { $('serr').hidden = true; $('s-warn').value = SET.warn; $('s-soon').value = SET.soon; $('s-exp').value = SET.expired; sPrev(); $('dset').showModal() }
$('s-reset').onclick = () => { $('s-warn').value = DEF.warn; $('s-soon').value = DEF.soon; $('s-exp').value = DEF.expired; sPrev() }
$('fset').onsubmit = async e => {
  e.preventDefault(); const er = $('serr'); er.hidden = true
  const x = { warn: parseInt($('s-warn').value), soon: $('s-soon').value.trim(), expired: $('s-exp').value.trim() }
  if (!(x.warn >= 1 && x.warn <= 30)) { er.textContent = 'Batas “segera habis” harus 1–30 hari.'; er.hidden = false; return }
  if (!x.soon || !x.expired) { er.textContent = 'Kedua pesan wajib diisi.'; er.hidden = false; return }
  await busy($('ss'), 'Menyimpan…', async () => {
    try { await api('saveSettings', x); applySet(x); $('dset').close(); draw(); say('Pengaturan disimpan') } catch (x2) { er.textContent = x2.message; er.hidden = false }
  })
}

/* ---------- ekspor CSV ---------- */
$('bcsv').onclick = () => {
  if (!rows.length) return say('Belum ada data untuk diekspor')
  const H = ['nama', 'nomor', 'grup', 'durasi', 'mulai', 'berakhir', 'status_sewa', 'nominal', 'metode', 'status_bayar', 'catatan']
  const cell = (k, r) => { const v = k === 'status_sewa' ? stat(r).t : r[k]; return k === 'nomor' ? '="' + v + '"' : '"' + String(v ?? '').replace(/"/g, '""') + '"' }
  const csv = '\ufeff' + H.join(',') + '\n' + rows.map(r => H.map(k => cell(k, r)).join(',')).join('\n')
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'data-sewa-' + today() + '.csv'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  say('CSV diunduh')
}

/* ---------- tab, ringkasan kas, pengeluaran, pengingat panel ---------- */
const KAT = ['Panel/Hosting', 'Domain', 'API/Layanan', 'Promosi', 'Bagi hasil', 'Lainnya']
let keluar = [], ingat = [], testi = [], tab = 'sewa', bln = 'semua'
const WHO = () => store.get('cz_who') || '', bulan = s => String(s).slice(0, 7)
const nrm = r => { const o = { ...r }; ['nominal', 'biaya', 'siklus', 'ingatkan', 'durasi'].forEach(k => { if (k in o) o[k] = +o[k] || 0 }); if ('nomor' in o) o.nomor = digits(o.nomor); return o }
const fail = (el, m) => { el.textContent = m; el.hidden = false }
const blnTxt = b => parse(b + '-01').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
const ico = (a, t, n) => '<button type="button" data-a="' + a + '" title="' + t + '" aria-label="' + t + ' ' + esc(n) + '"><svg class="i" viewBox="0 0 24 24"><use href="#i-' + { ext: 'clock', edit: 'edit', del: 'trash' }[a] + '"/></svg></button>'
const iSt = r => { const left = diff(r.tempo, today()); return { left, due: left <= r.ingatkan, k: left < 0 ? 'expired' : left <= r.ingatkan ? 'segera' : 'aktif', t: left < 0 ? 'Terlambat ' + -left + ' hari' : left === 0 ? 'Jatuh tempo hari ini' : left + ' hari lagi' } }

function drawKas() {
  const ms = [...new Set([bulan(today()), ...rows.map(r => bulan(r.mulai)), ...keluar.map(k => bulan(k.tanggal))])].filter(x => /^\d{4}-\d{2}$/.test(x)).sort().reverse()
  if (bln !== 'semua' && !ms.includes(bln)) bln = 'semua'
  const inM = d => bln === 'semua' || bulan(d) === bln, ks = keluar.filter(k => inM(k.tanggal))
  let masuk = 0, tagih = 0, nT = 0
  rows.forEach(r => { if (!inM(r.mulai)) return; if (r.status_bayar === 'Lunas') masuk += r.nominal; else { tagih += r.nominal; nT++ } })
  const out = ks.reduce((a, k) => a + k.nominal, 0), laba = masuk - out
  $('st').innerHTML = '<label class="stat mp">Periode<select id="bsel"><option value="semua">Semua waktu</option>' + ms.map(m => '<option value="' + m + '"' + (m === bln ? ' selected' : '') + '>' + blnTxt(m) + '</option>').join('') + '</select></label>' +
    [['ok', 'Pemasukan', rp(masuk), 'sewa lunas'], ['bad', 'Pengeluaran', rp(out), ks.length + ' catatan'], [laba < 0 ? 'bad' : 'ok big', 'Laba bersih', rp(laba), 'pemasukan − pengeluaran'], ['warn', 'Belum dibayar', rp(tagih), nT + ' pelanggan']]
      .map(s => '<div class="stat ' + s[0] + '"><span>' + s[1] + '</span><b>' + s[2] + '</b><small>' + s[3] + '</small></div>').join('')
}
$('st').onchange = e => { if (e.target.id === 'bsel') { bln = e.target.value; draw() } }
function drawTabs() { document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === tab)); ['sewa', 'keluar', 'ingat', 'testi', 'chat'].forEach(t => $('p-' + t).hidden = t !== tab) }
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.t; draw(); if (tab === 'chat') startWaPoll(); else stopWaPoll() } }

function drawKeluar() {
  const l = keluar.filter(k => bln === 'semua' || bulan(k.tanggal) === bln).sort((a, b) => b.tanggal.localeCompare(a.tanggal)), by = {}
  l.forEach(k => by[k.kategori] = (by[k.kategori] || 0) + k.nominal)
  $('kcat').innerHTML = Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => '<span class="bd segera">' + esc(k) + ' · <b>' + rp(v) + '</b></span>').join('')
  $('krows').innerHTML = l.map(k => '<tr data-id="' + esc(k.id) + '"><td data-l="Kategori"><b>' + esc(k.kategori) + '</b>' + (k.keterangan ? '<small>' + esc(k.keterangan) + '</small>' : '') + '</td><td data-l="Tanggal">' + tgl(k.tanggal) + '</td><td data-l="Nominal"><b>' + rp(k.nominal) + '</b><small>' + esc([k.metode, k.oleh].filter(Boolean).join(' · ')) + '</small></td><td class="ax">' + ico('edit', 'Edit', k.kategori) + ico('del', 'Hapus', k.kategori) + '</td></tr>').join('')
  $('kempty').hidden = !!l.length
}
function drawIngat() {
  const l = [...ingat].sort((a, b) => a.tempo.localeCompare(b.tempo))
  $('irows').innerHTML = l.map(r => { const s = iSt(r); return '<tr data-id="' + esc(r.id) + '"><td data-l="Layanan"><b>' + esc(r.nama) + '</b><small>' + esc(r.jenis) + (r.catatan ? ' · ' + esc(r.catatan) : '') + '</small></td><td data-l="Jatuh tempo"><b>' + tgl(r.tempo) + '</b><br><span class="bd ' + s.k + '">' + s.t + '</span></td><td data-l="Biaya"><b>' + rp(r.biaya) + '</b><small>tiap ' + r.siklus + ' hari</small></td><td class="ax">' + ico('ext', 'Sudah diperpanjang', r.nama) + ico('edit', 'Edit', r.nama) + ico('del', 'Hapus', r.nama) + '</td></tr>' }).join('')
  $('iempty').hidden = !!l.length
}
function drawDue() {
  const d = ingat.filter(r => iSt(r).due).sort((a, b) => a.tempo.localeCompare(b.tempo)), n = d.length
  $('tb-i').hidden = !n; $('tb-i').textContent = n; $('dueBan').hidden = !n
  $('dueBan').innerHTML = n ? '<b>⏰ Jangan lupa perpanjang:</b> ' + d.map(r => esc(r.nama) + ' (' + iSt(r).t.toLowerCase() + ')').join(', ') + '<button type="button" class="lnk">Buka pengingat</button>' : ''
  document.title = (n ? '(' + n + ') ' : '') + 'Admin – Cizzy Bot'
}
$('dueBan').onclick = e => { if (e.target.closest('button')) { tab = 'ingat'; draw() } }

async function save(t, rec, editing, btn, dlg, er) {
  await busy(btn, 'Menyimpan…', async () => {
    try {
      const j = await api(editing ? 'update' : 'add', editing ? { ...rec, id: editing.id } : rec, t), n = nrm(j.row), arr = t === 'keluar' ? keluar : ingat, i = arr.findIndex(x => x.id === n.id)
      i < 0 ? arr.push(n) : arr[i] = n; dlg.close(); draw(); say('Tersimpan')
    } catch (x) { fail(er, x.message) }
  })
}
const wire = (id, get, edit, del, ext) => $(id).onclick = e => {
  const b = e.target.closest('button[data-a]'); if (!b) return
  const r = get().find(x => x.id === b.closest('tr').dataset.id); if (!r) return
  b.dataset.a === 'edit' ? edit(r) : b.dataset.a === 'del' ? del(r) : ext(r)
}

/* testimoni (moderasi) */
const TS = { Menunggu: 'segera', Tampil: 'aktif', Ditolak: 'expired' }
const tb = (a, ic, t, n) => '<button type="button" data-a="' + a + '" title="' + t + '" aria-label="' + t + ' testimoni ' + esc(n) + '"><svg class="i" viewBox="0 0 24 24"><use href="#i-' + ic + '"/></svg></button>'
function drawTesti() {
  const o = { Menunggu: 0, Tampil: 1, Ditolak: 2 }, l = [...testi].sort((a, b) => o[a.status] - o[b.status] || String(b.dibuat).localeCompare(String(a.dibuat))), w = testi.filter(x => x.status === 'Menunggu').length
  $('tb-t').hidden = !w; $('tb-t').textContent = w
  $('trows').innerHTML = l.map(t => '<tr data-id="' + esc(t.id) + '"><td data-l="Pengirim"><b>' + esc(t.nama) + '</b><small>' + esc(t.grup || 'Tanpa grup') + '</small><small>' + '★'.repeat(t.bintang) + '☆'.repeat(5 - t.bintang) + ' · ' + tgl(String(t.dibuat).slice(0, 10)) + '</small></td><td data-l="Isi">' + esc(t.isi) + '</td><td data-l="Status"><span class="bd ' + (TS[t.status] || 'segera') + '">' + esc(t.status) + '</span></td><td class="ax">' + (t.status !== 'Tampil' ? tb('ok', 'check', 'Tampilkan', t.nama) : '') + (t.status !== 'Ditolak' ? tb('no', 'x', t.status === 'Tampil' ? 'Sembunyikan' : 'Tolak', t.nama) : '') + tb('del', 'trash', 'Hapus', t.nama) + '</td></tr>').join('')
  $('tempty').hidden = !!l.length
}
$('trows').onclick = async e => {
  const b = e.target.closest('button[data-a]'); if (!b) return
  const t = testi.find(x => x.id === b.closest('tr').dataset.id); if (!t) return
  if (b.dataset.a === 'del') return ask('Hapus testimoni?', 'Testimoni dari ' + t.nama + ' akan dihapus permanen.', 'Hapus', async () => { await api('delete', { id: t.id }, 'testi'); testi = testi.filter(x => x.id !== t.id); draw(); say('Testimoni dihapus') })
  b.disabled = true
  try { const j = await api('update', { id: t.id, status: b.dataset.a === 'ok' ? 'Tampil' : 'Ditolak' }, 'testi'); testi = testi.map(x => x.id === t.id ? nrm(j.row) : x); draw(); say(j.row.status === 'Tampil' ? 'Testimoni ditampilkan di web' : 'Testimoni disembunyikan') } catch (x) { b.disabled = false; say(x.message) }
}

/* pengeluaran */
let ek = null
opts($('k-kat'), KAT); opts($('k-met'), METODE)
function openK(k) {
  ek = k || null; $('kerr').hidden = true; $('kt').textContent = k ? 'Edit pengeluaran' : 'Tambah pengeluaran'
  $('k-tgl').value = k ? k.tanggal : today(); $('k-kat').value = k && KAT.includes(k.kategori) ? k.kategori : KAT[0]; $('k-nom').value = k ? k.nominal : ''
  $('k-met').value = k && METODE.includes(k.metode) ? k.metode : METODE[0]; $('k-ket').value = k ? k.keterangan : ''; $('dk').showModal(); $('k-nom').focus()
}
$('kadd').onclick = () => openK()
$('fk').onsubmit = e => {
  e.preventDefault(); const er = $('kerr'); er.hidden = true
  const rec = { tanggal: $('k-tgl').value, kategori: $('k-kat').value, nominal: parseInt($('k-nom').value) || 0, metode: $('k-met').value, keterangan: $('k-ket').value.trim(), oleh: ek ? ek.oleh : WHO() }
  if (!validDate(rec.tanggal)) return fail(er, 'Tanggal wajib diisi.')
  if (rec.nominal < 1) return fail(er, 'Nominal minimal Rp 1.')
  save('keluar', rec, ek, $('ks'), $('dk'), er)
}
wire('krows', () => keluar, openK, k => ask('Hapus pengeluaran?', k.kategori + ' · ' + rp(k.nominal) + ' (' + tgl(k.tanggal) + ') akan dihapus.', 'Hapus', async () => { await api('delete', { id: k.id }, 'keluar'); keluar = keluar.filter(x => x.id !== k.id); draw(); say('Pengeluaran dihapus') }))

/* pengingat panel */
let ei = null
opts($('i-jenis'), ['Panel/Hosting', 'Domain', 'API/Layanan', 'Lainnya'])
function openI(r) {
  ei = r || null; $('ierr').hidden = true; $('it').textContent = r ? 'Edit pengingat' : 'Tambah pengingat'
  $('i-nama').value = r ? r.nama : 'Panel bot ' + BOTNAME; $('i-jenis').value = r ? r.jenis : 'Panel/Hosting'; $('i-tempo').value = r ? r.tempo : addDays(today(), 30)
  $('i-siklus').value = r ? r.siklus : 30; $('i-biaya').value = r ? r.biaya : ''; $('i-ing').value = r ? r.ingatkan : 3; $('i-cat').value = r ? r.catatan : ''; $('di').showModal(); $('i-nama').focus()
}
$('iadd').onclick = () => openI()
$('fi').onsubmit = e => {
  e.preventDefault(); const er = $('ierr'); er.hidden = true
  const rec = { nama: $('i-nama').value.trim(), jenis: $('i-jenis').value, tempo: $('i-tempo').value, siklus: parseInt($('i-siklus').value) || 0, biaya: parseInt($('i-biaya').value) || 0, ingatkan: parseInt($('i-ing').value) || 0, catatan: $('i-cat').value.trim() }
  if (!rec.nama) return fail(er, 'Nama layanan wajib diisi.')
  if (!validDate(rec.tempo)) return fail(er, 'Tanggal jatuh tempo wajib diisi.')
  if (rec.siklus < 1) return fail(er, 'Siklus minimal 1 hari.')
  save('ingat', rec, ei, $('is'), $('di'), er)
}
function renew(r) {
  const baru = addDays(r.tempo > today() ? r.tempo : today(), r.siklus)
  ask('Sudah diperpanjang?', r.nama + ' → jatuh tempo baru ' + tgl(baru) + (r.biaya ? '. Biaya ' + rp(r.biaya) + ' otomatis dicatat sebagai pengeluaran.' : '.'), 'Ya, sudah', async () => {
    const j = await api('update', { id: r.id, tempo: baru }, 'ingat'); ingat = ingat.map(x => x.id === r.id ? nrm(j.row) : x)
    if (r.biaya > 0) { const k = await api('add', { tanggal: today(), kategori: KAT.includes(r.jenis) ? r.jenis : 'Lainnya', keterangan: 'Perpanjang ' + r.nama, nominal: r.biaya, metode: '', oleh: WHO() }, 'keluar'); keluar.push(nrm(k.row)) }
    draw(); say('Jatuh tempo baru: ' + tgl(baru))
  })
}
wire('irows', () => ingat, openI, r => ask('Hapus pengingat?', r.nama + ' akan dihapus.', 'Hapus', async () => { await api('delete', { id: r.id }, 'ingat'); ingat = ingat.filter(x => x.id !== r.id); draw(); say('Pengingat dihapus') }), renew)


/* ---------- PANTAU CHAT LIVE (CLONE WA WEB) ---------- */
/* Tanpa port: bot setor chat ke Google Apps Script, web membaca dari sana (aksi monChats / monCmd). */
let waChats = [], waActiveJid = '', waFilter = 'all', waPollTimer = null, waOnline = false, waVer = 0, waBusy = false
const waPending = new Map() // id perintah -> { type, jid, text, ts }
const agoTxt = ms => ms < 60000 ? Math.max(1, Math.round(ms / 1000)) + ' detik' : ms < 3600000 ? Math.round(ms / 60000) + ' menit' : Math.round(ms / 3600000) + ' jam'
async function unzip64(b64) {
  const bin = Uint8Array.from(atob(b64), ch => ch.charCodeAt(0))
  const stream = new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))
  return JSON.parse(await new Response(stream).text())
}

const fmtClock = ts => {
  if (!ts) return ''
  const d = new Date(ts)
  return pad(d.getHours()) + ':' + pad(d.getMinutes())
}
const fmtDay = ts => {
  if (!ts) return ''
  const d = new Date(ts), now = new Date()
  if (iso(d) === iso(now)) return 'Hari ini'
  if (iso(d) === addDays(iso(now), -1)) return 'Kemarin'
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}
const initials = name => String(name || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?'

function matchSewa(chat) {
  if (!chat) return null
  if (chat.isGroup) {
    const nm = String(chat.name || '').toLowerCase().trim()
    return rows.find(r => r.grup && (r.grup.toLowerCase().trim() === nm || nm.includes(r.grup.toLowerCase().trim()) || r.grup.toLowerCase().trim().includes(nm))) || null
  }
  const num = digits(chat.jid)
  return rows.find(r => r.nomor && num && (r.nomor === num || r.nomor.endsWith(num.slice(-9)))) || null
}

function seedDemoChats() {
  const now = Date.now()
  return [
    {
      jid: '120363000111222@g.us',
      name: 'Rina Store Official',
      isGroup: true,
      participantsCount: 142,
      spamCount: 0,
      lastTs: now - 45000,
      messages: [
        { id: 'm1', ts: now - 300000, sender: '628129998887', senderName: 'Dinda', fromMe: false, text: '.list', spam: false },
        { id: 'm2', ts: now - 298000, sender: 'bot', senderName: BOTNAME, fromMe: true, text: '📋 *DAFTAR PRODUK RINA STORE*\n1. Netflix 1P1U - Rp 25.000\n2. Spotify Famplan - Rp 15.000', spam: false },
        { id: 'm3', ts: now - 45000, sender: '628129998887', senderName: 'Dinda', fromMe: false, text: '.order Netflix 1', spam: false }
      ]
    },
    {
      jid: '120363000999888@g.us',
      name: 'Budi Premium Apps',
      isGroup: true,
      participantsCount: 89,
      spamCount: 1,
      lastTs: now - 15000,
      messages: [
        { id: 'm4', ts: now - 120000, sender: '628561112223', senderName: 'Unknown Member', fromMe: false, text: 'Join grup mabar gratis https://chat.whatsapp.com/AbCdEfGhIjKlMn', spam: true, spamReason: 'Link grup WA' },
        { id: 'm5', ts: now - 119000, sender: 'bot', senderName: BOTNAME, fromMe: true, text: '⚠️ Link grup terdeteksi! Pesan dihapus otomatis oleh Anti-Link.', spam: false },
        { id: 'm6', ts: now - 15000, sender: '6285711112222', senderName: 'Budi (Owner GC)', fromMe: false, text: 'Mantap bot langsung kick link', spam: false }
      ]
    },
    {
      jid: '6282233344455@s.whatsapp.net',
      name: 'Sari Game',
      isGroup: false,
      participantsCount: 2,
      spamCount: 0,
      lastTs: now - 600000,
      messages: [
        { id: 'm7', ts: now - 620000, sender: '6282233344455', senderName: 'Sari Game', fromMe: false, text: 'Kak cara aktifin fitur antilink di grup gimana ya?', spam: false },
        { id: 'm8', ts: now - 600000, sender: 'bot', senderName: BOTNAME, fromMe: true, text: 'Halo kak! Ketik *.antilink on* di dalam grup (pastikan bot sudah jadi admin grup ya).', spam: false }
      ]
    }
  ]
}

async function monFetch(path, body) {
  if (DEMO) {
    if (!waChats.length) waChats = seedDemoChats()
    if (path === '/send' && body) {
      const c = waChats.find(x => x.jid === body.jid)
      if (c) {
        c.messages.push({ id: 's' + Date.now(), ts: Date.now(), sender: 'bot', senderName: BOTNAME, fromMe: true, text: body.text, spam: false })
        if (c.messages.length > 50) c.messages = c.messages.slice(-50)
        c.lastTs = Date.now()
      }
      return { ok: true }
    }
    if (path === '/clear-spam' && body) {
      const c = waChats.find(x => x.jid === body.jid)
      if (c) { c.spamCount = 0; c.messages.forEach(m => m.spam = false) }
      return { ok: true }
    }
    if (path === '/leave' && body) {
      waChats = waChats.filter(x => x.jid !== body.jid)
      if (waActiveJid === body.jid) waActiveJid = ''
      return { ok: true }
    }
    return { ok: true, demo: true, chats: waChats }
  }
  // mode asli: perintah dititip ke Apps Script, bot mengambilnya dalam beberapa detik
  const type = path === '/send' ? 'send' : path === '/clear-spam' ? 'clear' : path === '/leave' ? 'leave' : ''
  if (!type) throw new Error('Aksi tidak dikenal')
  const j = await api('monCmd', { type, jid: body.jid, text: body.text || '' })
  waPending.set(j.id, { type, jid: body.jid, text: body.text || '', ts: Date.now() })
  return j
}

async function syncWa(quiet) {
  if (DEMO) {
    const j = await monFetch('/chats')
    waChats = j.chats
    $('wa-dot').className = 'wa-dot'
    $('wa-conn-txt').textContent = 'Mode Demo (simulasi chat/GC)'
    drawWa(); if (!quiet) say('Chat diperbarui')
    return
  }
  if (waBusy) return
  waBusy = true
  try {
    const j = await api('monChats', { ver: waVer })
    if (j.z) { const d = await unzip64(j.z); waChats = Array.isArray(d.chats) ? d.chats : []; waVer = j.ver }
    else if (!j.ver) waVer = 0
    // hasil perintah yang tadi dititip
    for (const r of j.res || []) {
      const p = waPending.get(r.id); if (!p) continue
      waPending.delete(r.id)
      if (!r.ok) say('Gagal: ' + (r.error || 'bot menolak perintah'))
      else if (p.type === 'leave') say('Bot sudah keluar dari grup')
    }
    for (const [id, p] of waPending) if (Date.now() - p.ts > 4 * 60000) { waPending.delete(id); say('Perintah tidak diproses bot (bot mati?)') }
    const lama = j.seen ? j.now - j.seen : Infinity
    waOnline = lama < 75000
    let txt, dot
    if (!j.seen) { txt = 'Menunggu bot… (bot belum pernah setor. Sudah update bot & deploy Code.gs versi baru?)'; dot = 'off' }
    else if (!waOnline) { txt = 'Bot tidak menghubungi web sejak ' + agoTxt(lama) + ' lalu (panel mati / bot error?)'; dot = 'off' }
    else if (!j.waOnline) { txt = 'Bot hidup, tapi WhatsApp sedang terputus'; dot = 'off' }
    else if (!waVer) { txt = 'Bot tersambung, menunggu kiriman chat pertama…'; dot = 'on' }
    else { txt = 'Terhubung · ' + waChats.filter(c => c.isGroup).length + ' GC, ' + waChats.filter(c => !c.isGroup).length + ' PC'; dot = 'on' }
    $('wa-dot').className = 'wa-dot ' + dot
    $('wa-conn-txt').textContent = txt
    $('wa-conn-txt').title = txt
    drawWa()
    if (!quiet) say('Chat diperbarui')
  } catch (e) {
    waOnline = false
    $('wa-dot').className = 'wa-dot off'
    $('wa-conn-txt').textContent = e.message || 'Gagal memuat chat'
    console.warn('[Pantau Chat]', e)
    if (!quiet) say(e.message || 'Gagal memuat chat')
  } finally { waBusy = false }
}

function startWaPoll() {
  syncWa(true)
  clearInterval(waPollTimer)
  waPollTimer = setInterval(() => { if (tab === 'chat' && !document.hidden) syncWa(true) }, 3000)
}
function stopWaPoll() {
  clearInterval(waPollTimer)
  waPollTimer = null
}

function drawWa() {
  const spamTotal = waChats.reduce((n, c) => n + (c.spamCount || 0), 0)
  $('tb-c').hidden = !spamTotal
  $('tb-c').textContent = spamTotal

  const q = $('wa-q').value.trim().toLowerCase()
  const list = [...waChats]
    .sort((a, b) => (b.lastTs || 0) - (a.lastTs || 0))
    .filter(c => {
      if (waFilter === 'gc' && !c.isGroup) return false
      if (waFilter === 'pc' && c.isGroup) return false
      if (waFilter === 'spam' && !(c.spamCount > 0)) return false
      if (!q) return true
      const sw = matchSewa(c)
      const hay = [c.name, c.jid, sw ? sw.nama : '', sw ? sw.grup : ''].join(' ').toLowerCase()
      return hay.includes(q)
    })

  $('wa-list').innerHTML = list.length ? list.map(c => {
    const sw = matchSewa(c), st = sw ? stat(sw) : null
    const last = (c.messages && c.messages[c.messages.length - 1]) || null
    const act = c.jid === waActiveJid ? ' act' : ''
    const spm = c.spamCount > 0 ? ' spam' : ''
    const preview = last ? (last.fromMe ? 'Anda: ' : (c.isGroup && last.senderName ? last.senderName + ': ' : '')) + last.text : 'Belum ada pesan terekam'
    return '<button type="button" class="wa-item' + act + spm + '" data-jid="' + esc(c.jid) + '">' +
      '<div class="wa-av' + (c.isGroup ? '' : ' pc') + '">' + esc(initials(c.name)) + '</div>' +
      '<div class="wa-it-body">' +
        '<div class="wa-it-top"><span class="wa-it-name">' + esc(c.name || c.jid) + '</span><span class="wa-it-time">' + fmtClock(c.lastTs) + '</span></div>' +
        '<div class="wa-it-sub">' +
          '<span class="wa-tag">' + (c.isGroup ? 'GC' : 'PC') + '</span>' +
          (sw ? '<span class="wa-tag ' + (st.k === 'expired' ? 'exp' : 'sewa') + '">' + esc(sw.nama) + ' · ' + esc(st.t) + '</span>' : '') +
          (c.spamCount > 0 ? '<span class="wa-tag spam">⚠️ ' + c.spamCount + ' SPAM</span>' : '') +
        '</div>' +
        '<div class="wa-it-last">' + esc(preview) + '</div>' +
      '</div></button>'
  }).join('') : '<p class="empty" style="padding:1.5rem 1rem;font-size:.86rem">Tidak ada obrolan yang cocok.</p>'

  const active = waChats.find(c => c.jid === waActiveJid)
  if (!active) {
    $('wa-none').hidden = false
    $('wa-room').hidden = true
    $('wa-shell').classList.remove('in-room')
    return
  }

  $('wa-none').hidden = true
  $('wa-room').hidden = false
  $('wa-shell').classList.add('in-room')

  const sw = matchSewa(active), st = sw ? stat(sw) : null
  $('wa-h-av').textContent = initials(active.name)
  $('wa-h-av').className = 'wa-av' + (active.isGroup ? '' : ' pc')
  $('wa-h-name').textContent = active.name || active.jid
  if (sw) {
    $('wa-h-sewa').hidden = false
    $('wa-h-sewa').className = 'bd ' + st.k
    $('wa-h-sewa').textContent = 'Penyewa: ' + sw.nama + ' (' + st.t + ')'
  } else {
    $('wa-h-sewa').hidden = true
  }
  $('wa-h-sub').textContent = (active.isGroup ? 'Grup · ' + (active.participantsCount || '?') + ' member · ' : 'Chat Pribadi · ') + active.jid
  $('wa-clear-spam').hidden = !(active.spamCount > 0)
  $('wa-leave').hidden = !active.isGroup

  const box = $('wa-msgs')
  const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 90
  let lastDay = ''
  const msgs = (active.messages || []).concat([...waPending.values()].filter(p => p.type === 'send' && p.jid === active.jid).map(p => ({ ts: p.ts, fromMe: true, text: p.text, wait: true })))
  box.innerHTML = msgs.length ? msgs.map(m => {
    const day = fmtDay(m.ts)
    const dayHtml = day !== lastDay ? '<div class="wa-day">' + esc(day) + '</div>' : ''
    lastDay = day
    const cls = 'wa-b' + (m.fromMe ? ' me' : '') + (m.spam ? ' spam' : '')
    const senderLabel = m.fromMe ? BOTNAME : (m.senderName || digits(m.sender) || 'User')
    return dayHtml + '<div class="' + cls + '">' +
      '<div class="wa-b-sender"><span>' + esc(senderLabel) + '</span>' + (m.spam ? '<span class="wa-b-spam-pill">⚠️ ' + esc(m.spamReason || 'SPAM') + '</span>' : '') + '</div>' +
      '<div class="wa-b-text">' + esc(m.text || '') + '</div>' +
      '<div class="wa-b-meta"><span>' + (m.wait ? '⏳ menunggu bot… ' : '') + fmtClock(m.ts) + '</span></div>' +
    '</div>'
  }).join('') : '<div class="wa-day">Belum ada riwayat chat (maksimal 50 pesan terakhir disimpan otomatis)</div>'

  if (atBottom) box.scrollTop = box.scrollHeight
}

$('wa-fl').onclick = e => {
  const b = e.target.closest('button[data-wf]'); if (!b) return
  waFilter = b.dataset.wf
  $('wa-fl').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.wf === waFilter))
  drawWa()
}
$('wa-q').oninput = drawWa
$('wa-sync').onclick = () => syncWa(false)
$('wa-list').onclick = e => {
  const it = e.target.closest('.wa-item'); if (!it) return
  waActiveJid = it.dataset.jid
  drawWa()
  const box = $('wa-msgs'); box.scrollTop = box.scrollHeight
}
$('wa-back').onclick = () => { waActiveJid = ''; drawWa() }

$('wa-send-form').onsubmit = async e => {
  e.preventDefault()
  const inp = $('wa-input'), txt = inp.value.trim()
  if (!txt || !waActiveJid) return
  await busy($('wa-send-btn'), 'Mengirim…', async () => {
    try {
      await monFetch('/send', { jid: waActiveJid, text: txt })
      inp.value = ''
      drawWa()
      setTimeout(() => syncWa(true), 1500)
      const box = $('wa-msgs'); box.scrollTop = box.scrollHeight
    } catch (err) { say(err.message) }
  })
}

$('wa-clear-spam').onclick = async () => {
  if (!waActiveJid) return
  try {
    await monFetch('/clear-spam', { jid: waActiveJid })
    const c = waChats.find(x => x.jid === waActiveJid)
    if (c) { c.spamCount = 0; (c.messages || []).forEach(m => { m.spam = false }) }
    drawWa()
    say('Status spam dibersihkan')
  } catch (err) { say(err.message) }
}

$('wa-leave').onclick = () => {
  const active = waChats.find(c => c.jid === waActiveJid); if (!active) return
  ask('Keluar dari grup ini?', 'Bot akan langsung keluar dari grup "' + (active.name || active.jid) + '".', 'Keluar GC', async () => {
    await monFetch('/leave', { jid: active.jid })
    waActiveJid = ''
    drawWa()
    say('Perintah dikirim, bot keluar dalam beberapa detik')
  })
}

/* ---------- mulai ---------- */
$('lw').value = WHO()
document.querySelectorAll('.nm').forEach(e => e.textContent = BOTNAME)
if (token) openApp(); else showLogin()
})()
