/* Semua isi diambil dari data.js (dibuat sync.js dari script bot). */
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))
const cl = s => String(s).replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').replace(/\s+/g, ' ').trim()   // teks web tanpa emoji
const wa = (n, t) => 'https://wa.me/' + n + (t ? '?text=' + encodeURIComponent(t) : '')
const fmt = s => esc(s).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/(^|[\s(])_([^_\n]+)_/g, '$1<i>$2</i>')
const rp = n => 'Rp ' + Math.round(n).toLocaleString('id-ID')
const num = s => parseInt(String(s).replace(/\D/g, '')) || 0
const say = m => { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => t.classList.remove('on'), 1800) }
const copy = (txt, m) => { const ok = () => say(m), fb = () => { const a = document.createElement('textarea'); a.value = txt; document.body.append(a); a.select(); try { document.execCommand('copy') } catch (e) {} a.remove(); ok() }; navigator.clipboard ? navigator.clipboard.writeText(txt).then(ok, fb) : fb() }
const svg = n => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-' + n + '"/></svg>'

/* identitas & kontak */
document.querySelectorAll('#nm,#nm2,#nm3').forEach(e => e.textContent = BOT.nama)
document.title = BOT.nama + ' – Bot toko untuk grup WhatsApp jualan'
/* sewa lewat 2 admin: tombol ganda, atau dialog pilihan (menu atas & dock HP) */
const msg = 'Halo kak, saya mau sewa ' + BOT.nama, fmtNo = n => '+' + n.replace(/^(\d{2})(\d{3})(\d{4})(\d+)$/, '$1 $2-$3-$4')
const adm = BOT.owner.map((n, i) => ({ n, label: 'Admin ' + (i + 1), href: wa(n, msg) }))
document.querySelectorAll('[data-pair]').forEach(el => { el.innerHTML = adm.map((a, i) => '<a class="btn' + (i === 0 ? (el.dataset.pair === 'kun' ? ' kun' : '') : ' alt') + '" href="' + a.href + '" target="_blank" rel="noopener"><svg class="i" viewBox="0 0 24 24"><use href="#i-chat"/></svg>' + a.label + '</a>').join('') })
$('sopts').innerHTML = adm.map(a => '<a class="sopt" href="' + a.href + '" target="_blank" rel="noopener"><span class="av">' + a.label.slice(-1) + '</span><span><b>' + a.label + '</b><small>' + fmtNo(a.n) + '</small></span><span class="go">Chat →</span></a>').join('')
const sdlg = $('sewaDlg')
document.querySelectorAll('[data-sewa-open]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); sdlg.showModal() }))
sdlg.addEventListener('click', e => { if (e.target === sdlg || e.target.closest('[data-x]') || e.target.closest('.sopt')) sdlg.close() })
$('bot').href = wa(BOT.nomor, '.menu'); $('num').textContent = '+' + BOT.nomor
$('ver').textContent = 'Versi ' + BOT.versi + ' · ' + BOT.tanggal
const perHari = h => num(h[1]) / num(h[0])
const murah = BOT.harga.reduce((a, b) => perHari(a) <= perHari(b) ? a : b), low = BOT.harga.reduce((a, b) => num(a[1]) <= num(b[1]) ? a : b)
$('from').innerHTML = 'Sewa mulai <b>' + esc(low[1]) + '</b> / ' + esc(low[0]) + (BOT.trial ? ' · trial gratis ' + BOT.trial + ' hari' : '')

/* chat demo: isi asli bot (tema & template dari script) */
const SAMPLE = [{ cat: 'streaming', names: ['netflix', 'spotify'] }, { cat: 'game', names: ['mobile legends', 'free fire'] }, { cat: '', names: ['jasa desain'] }]
const TIP = '💡 _Ketik *nama produk* untuk rincian • *.order <produk>* untuk beli_'
function listText(k) {
  const T = TEMA[k], tgl = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); let n = 0
  const head = T.head({ toko: 'Toko Cizzy', sapa: ['Halo kak, selamat datang! ✨'], tgl, promo: 'Diskon akhir tahun' })
  const blocks = SAMPLE.map(c => T.cat(c.cat || 'lainnya', !!c.cat, c.names.map(name => ({ no: ++n, name, kosong: name === 'free fire' }))))
  return [head, ...blocks, T.note(['Transaksi lewat admin', 'Jam order 08.00–22.00']), TIP].filter(Boolean).join('\n\n')
}
const trx = (t, v) => BOT.tpl[t].replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m).split('\n').filter(l => !/\{\w+\}/.test(l)).join('\n').trim()
const V = { id: 'TRX-0012', pesanan: 'Netflix 1 bulan', pembeli: '@pembeli', waktu: '10 Des 2026, 14.20 WIB', toko: 'Toko Cizzy' }
function bubble(box, t, me) { const d = document.createElement('div'); d.className = 'msg' + (me ? ' me' : ''); d.innerHTML = fmt(t); box.append(d); box.scrollTop = box.scrollHeight }
const chat = $('chat'), ids = Object.keys(TEMA).filter(k => k !== 'custom'); let tm
function show(k, first) {
  clearTimeout(tm); chat.innerHTML = ''
  document.querySelectorAll('#themes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k))
  $('hint').textContent = 'Tema ' + TEMA[k].nama + ': ' + cl(TEMA[k].desk).replace(/[^\p{L}\p{N}\s,.&()-]/gu, '').replace(/\s+/g, ' ').trim()
  bubble(chat, 'list', true)
  const dots = document.createElement('div'); dots.className = 'dots'; dots.innerHTML = '<i></i><i></i><i></i>'; chat.append(dots)
  tm = setTimeout(() => { dots.remove(); bubble(chat, listText(k)); chat.scrollTop = 0 }, first ? 900 : 450)
}
ids.forEach(k => { const b = document.createElement('button'); b.dataset.k = k; b.textContent = TEMA[k].nama; b.onclick = () => show(k); $('themes').append(b) })
show(ids[0], true)

/* alur order (sticky phone, berganti saat scroll) */
const S = [
  ['Pembeli cek katalog', 'Cukup ketik list. Katalog muncul rapi dengan nomor, kategori, dan tanda stok kosong, sesuai tema yang dipilih admin.', [['list', 1], [listText('default')]]],
  ['Pembeli order', 'Ketik .order lalu nama produk. Admin grup otomatis ditag, jadi tidak ada order yang terlewat.', [['.order netflix', 1], ['Order *netflix* diterima. Admin sudah ditandai, mohon ditunggu ya kak.']]],
  ['Admin memproses', 'Admin balas pesanan dengan .p. Pembeli langsung tahu pesanannya sedang jalan, lengkap dengan ID transaksi.', [['.p', 1], [trx('proses', V)]]],
  ['Selesai dan tercatat', 'Admin balas .d dengan nominal. Transaksi masuk rekap, jadi omset harian dan bulanan dan pembeli terbanyak bisa dicek kapan saja.', [['.d 25000 via dana', 1], [trx('done', { ...V, nominal: 'Rp25.000', catatan: 'via dana' })]]]
]
const chat2 = $('chat2'), stepsBox = $('steps')
S.forEach((s, i) => stepsBox.insertAdjacentHTML('beforeend', '<div class="st" data-i="' + i + '"><small>Langkah ' + (i + 1) + ' dari ' + S.length + '</small><h3>' + s[0] + '</h3><p>' + s[1] + '</p></div>'))
const SN = ['Katalog', 'Order', 'Proses', 'Selesai']
stepsBox.querySelector('h2').insertAdjacentHTML('afterend', '<div class="sn" id="sn" role="group" aria-label="Langkah order">' + S.map((x, i) => '<button type="button" data-i="' + i + '">' + (i + 1) + '. ' + SN[i] + '</button>').join('') + '</div>')
let storyAt = -1, auto = 0
function story(i) {
  if (i === storyAt) return; storyAt = i; chat2.innerHTML = ''
  S.slice(0, i + 1).forEach(s => s[2].forEach(m => bubble(chat2, m[0], m[1])))
  document.querySelectorAll('.st').forEach(e => e.classList.toggle('on', +e.dataset.i === i))
  document.querySelectorAll('#sn button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i))
  chat2.scrollTop = chat2.scrollHeight - chat2.clientHeight > 0 ? chat2.scrollHeight : 0
}
const sio = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && story(+e.target.dataset.i)), { rootMargin: '-40% 0px -40% 0px' })
document.querySelectorAll('.st').forEach(e => sio.observe(e)); story(0)

/* fitur: ikon SVG sesuai kata kunci */
const IC = [[/katalog/i, 'grid'], [/kategori/i, 'tag'], [/order/i, 'cart'], [/rekap|omset/i, 'chart'], [/transaksi/i, 'receipt'], [/kata-kata|wording/i, 'edit'], [/stok|stock/i, 'box'], [/welcome|bye/i, 'bell'], [/anti/i, 'shield'], [/stiker teks|brat/i, 'type'], [/stiker/i, 'smile'], [/gambar/i, 'image'], [/tag all|hidetag/i, 'users'], [/downloader|youtube/i, 'down'], [/slow|afk/i, 'clock'], [/jadwal|top buyer/i, 'cal']]
$('fit').innerHTML = BOT.fitur.map((l, i) => { const t = cl(l), ic = (IC.find(x => x[0].test(t)) || [0, 'grid'])[1]
  return '<li data-r style="--d:' + (i % 3) * .08 + 's"><span class="ic">' + svg(ic) + '</span><span>' + fmt(t) + '</span></li>' }).join('')

/* statistik */
const M = Object.entries(BOT.menus).filter(([k]) => k !== 'owner').map(([k, v]) => ({ k, nama: cl(v[1]).replace(/^ADMIN • /, '').replace(/^SINGKATAN PERINTAH$/, 'Singkatan').toLowerCase(), rows: v[2], admin: /^ADMIN/.test(v[1]) }))
const total = M.reduce((n, m) => n + m.rows.length, 0)
$('stats').innerHTML = [[total, 'perintah siap pakai'], [BOT.fitur.length, 'fitur toko dan grup'], [Object.keys(TEMA).length, 'tema tampilan list']].map(s => '<div data-r><b data-n="' + s[0] + '">0</b><span>' + s[1] + '</span></div>').join('') + '<div data-r style="--d:.2s"><b>' + rp(perHari(murah)) + '</b><span>per hari, paket ' + esc(murah[0]) + '</span></div>'
$('ctitle').textContent = total + ' perintah siap pakai'

/* perintah */
let cat = 'semua'
const PAGE = 8, STEP = 12; let shown = PAGE
const cats = $('cats'), box = $('cmds'), q = $('q')
;[{ k: 'semua', nama: 'Semua' }, ...M].forEach(m => { const b = document.createElement('button'); const lb = m.k === 'semua' ? 'Semua' : m.nama.replace(/^fun.*/, 'fun'); b.textContent = lb.charAt(0).toUpperCase() + lb.slice(1); if (m.admin) b.title = 'Perintah admin: ' + m.nama; b.setAttribute('aria-pressed', m.k === 'semua'); b.onclick = () => { cat = m.k; shown = PAGE; cats.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw() }; cats.append(b) })
function draw() {
  const s = q.value.trim().toLowerCase(), hit = []
  M.filter(m => cat === 'semua' || m.k === cat).forEach(m => m.rows.forEach(r => { const d = cl(r[1]); if (!s || (r[0] + ' ' + d).toLowerCase().includes(s)) hit.push([r[0], d]) }))
  box.innerHTML = hit.slice(0, shown).map(r => '<div class="cmd"><code>' + esc(r[0]) + '</code><small>' + esc(r[1]) + '</small><button data-c="' + esc(r[0]) + '">Salin</button></div>').join('')
  $('none').hidden = hit.length > 0
  const left = hit.length - shown
  $('cinfo').textContent = hit.length ? 'Menampilkan ' + Math.min(shown, hit.length) + ' dari ' + hit.length + ' perintah' : ''
  $('more').hidden = left <= 0; $('more').textContent = 'Tampilkan ' + Math.min(STEP, left) + ' lagi'
}
$('more').onclick = () => { shown += STEP; draw() }
box.onclick = e => { const b = e.target.closest('button'); if (!b) return; const w = b.dataset.c.match(/^\S+/)[0]; copy(w, 'Disalin: ' + w) }
q.oninput = () => { shown = PAGE; draw() }; draw()

/* harga & update */
$('plans').innerHTML = BOT.harga.map((h, i) => { const best = h === murah && BOT.harga.length > 1
  return '<div class="plan' + (best ? ' best' : '') + '" data-r style="--d:' + i * .1 + 's">' + (best ? '<span class="tag">Paling hemat</span>' : '') + '<div class="d">' + esc(h[0]) + '</div><div class="p">' + esc(h[1]) + '</div><div class="per">sekitar ' + rp(perHari(h)) + ' per hari</div></div>' }).join('')
$('utitle').textContent = 'Update versi ' + BOT.versi + ' · ' + BOT.tanggal
const sec = (t, a) => a.length ? '<h3>' + t + '</h3><ul>' + a.map(x => Array.isArray(x) ? '<li><b>' + esc(cl(x[0])) + '</b>' + esc(cl(x[1])) + '</li>' : '<li>' + esc(cl(x)) + '</li>').join('') + '</ul>' : ''
$('log').innerHTML = sec('Baru', BOT.baru) + sec('Diubah', BOT.ubah) + sec('Diperbaiki', BOT.perbaikan)
document.querySelector('footer .wrap').insertAdjacentHTML('beforeend', '<p>Hubungi: ' + BOT.owner.map((n, i) => '<a href="' + wa(n) + '" target="_blank" rel="noopener">Admin ' + (i + 1) + ' (+' + n + ')</a>').join(' · ') + '</p>')

/* animasi scroll: elemen masuk dan keluar (arah keluar ikut arah scroll) */
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches
function count(el) { const to = +el.dataset.n, t0 = performance.now(); const f = t => { const p = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); p < 1 && requestAnimationFrame(f) }; reduce ? el.textContent = to : requestAnimationFrame(f) }
/* muncul sekali saja (tidak membalik saat scroll balik) supaya scroll di HP tetap ringan */
const rio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return
  const el = e.target; el.classList.add('in'); rio.unobserve(el); const n = el.querySelector('[data-n]'); n && count(n)
}), { threshold: .12, rootMargin: '0px 0px -6% 0px' })
document.querySelectorAll('[data-r]').forEach(e => rio.observe(e))

/* progress bar, header, parallax */
const prog = $('prog'), hd = $('top-h'), stage = $('stage'), chips = [...document.querySelectorAll('.chip')]; let tick = false, cleared = false
const fine = matchMedia('(min-width:901px) and (hover:hover)').matches   // parallax hanya di desktop
function onScroll() {
  tick = false; const y = scrollY, max = document.documentElement.scrollHeight - innerHeight
  prog.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')'; hd.classList.toggle('solid', y > 40)
  if (reduce || !fine || y > 1000) return
  stage.style.transform = 'translateY(' + (-y * .05).toFixed(1) + 'px)'
  chips.forEach(c => c.style.transform = 'translateY(' + (-y * c.dataset.p).toFixed(1) + 'px)')
}
addEventListener('scroll', () => { if (scrollY < 500) { if (!cleared) { cleared = true; document.querySelectorAll('#dock a[aria-current]').forEach(x => x.removeAttribute('aria-current')) } } else cleared = false; if (!tick) { tick = true; requestAnimationFrame(onScroll) } }, { passive: true }); onScroll()

/* dock HP: tandai bagian yang sedang dibuka */
const dockLinks = [...document.querySelectorAll('#dock a[href^="#"]')]
const dio = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && dockLinks.forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id))), { rootMargin: '-45% 0px -50% 0px' })
dockLinks.forEach(a => { const t = document.querySelector(a.getAttribute('href')); t && dio.observe(t) })

/* alur di HP: pilih langkah lewat tombol (otomatis ganti tiap beberapa detik), tidak menahan scroll halaman */
const mob = matchMedia('(max-width:900px)')
function autoplay(on) { clearInterval(auto); if (on && mob.matches && !reduce) auto = setInterval(() => story((storyAt + 1) % S.length), 5500) }
$('sn').onclick = e => { const b = e.target.closest('button'); if (!b) return; autoplay(false); story(+b.dataset.i) }
new IntersectionObserver(es => autoplay(es[0].isIntersecting && !$('sn').dataset.t), { threshold: .4 }).observe($('alur'))
$('sn').addEventListener('click', () => $('sn').dataset.t = '1')
