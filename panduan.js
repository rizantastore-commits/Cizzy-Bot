/* Cizzy Bot — halaman Panduan. Nama, nomor, harga, dan contoh tema dibaca dari data.js (sama dengan index.html). */
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))
const wa = (n, t) => 'https://wa.me/' + n + (t ? '?text=' + encodeURIComponent(t) : '')
const fmt = s => esc(s).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/(^|[\s(])_([^_\n]+)_/g, '$1<i>$2</i>')
const rp = n => 'Rp ' + Math.round(n).toLocaleString('id-ID')
const num = s => parseInt(String(s).replace(/\D/g, '')) || 0
const say = m => { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => t.classList.remove('on'), 1800) }
const copy = (txt, m) => { const ok = () => say(m), fb = () => { const a = document.createElement('textarea'); a.value = txt; document.body.append(a); a.select(); try { document.execCommand('copy') } catch (e) {} a.remove(); ok() }; navigator.clipboard ? navigator.clipboard.writeText(txt).then(ok, fb) : fb() }
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches

/* identitas, versi, kontak */
document.querySelectorAll('#nm,#nm3').forEach(e => e.textContent = BOT.nama)
document.title = 'Panduan ' + BOT.nama + ' – Panduan lengkap penyewa pemula'
$('ver').textContent = 'Panduan penyewa pemula · bot v' + BOT.versi
const msg = 'Halo kak, saya mau sewa ' + BOT.nama, fmtNo = n => '+' + n.replace(/^(\d{2})(\d{3})(\d{4})(\d+)$/, '$1 $2-$3-$4')
const adm = BOT.owner.map((n, i) => ({ n, label: 'Admin ' + (i + 1), href: wa(n, msg) }))
document.querySelectorAll('[data-pair]').forEach(el => { el.innerHTML = adm.map((a, i) => '<a class="btn' + (i === 0 ? (el.dataset.pair === 'kun' ? ' kun' : '') : ' alt') + '" href="' + a.href + '" target="_blank" rel="noopener"><svg class="i" viewBox="0 0 24 24"><use href="#i-chat"/></svg>' + a.label + '</a>').join('') })
$('sopts').innerHTML = adm.map(a => '<a class="sopt" href="' + a.href + '" target="_blank" rel="noopener"><span class="av">' + a.label.slice(-1) + '</span><span><b>' + a.label + '</b><small>' + fmtNo(a.n) + '</small></span><span class="go">Chat →</span></a>').join('')
const sdlg = $('sewaDlg')
/* di halaman ini, "Sewa" membuka pilihan admin (bukan loncat ke beranda) */
document.querySelectorAll('[data-sewa-open]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); sdlg.showModal() }))
sdlg.addEventListener('click', e => { if (e.target === sdlg || e.target.closest('[data-x]') || e.target.closest('.sopt')) sdlg.close() })
$('bot').href = wa(BOT.nomor, '.menu')
document.querySelector('footer .wrap').insertAdjacentHTML('beforeend', '<p>Hubungi: ' + BOT.owner.map((n, i) => '<a href="' + wa(n) + '" target="_blank" rel="noopener">Admin ' + (i + 1) + ' (+' + n + ')</a>').join(' · ') + '</p>')

/* harga sewa dari data bot */
const perHari = h => num(h[1]) / num(h[0])
const murah = BOT.harga.reduce((a, b) => perHari(a) <= perHari(b) ? a : b)
$('g-plans').innerHTML = BOT.harga.map(h => { const best = h === murah && BOT.harga.length > 1
  return '<div class="plan' + (best ? ' best' : '') + '">' + (best ? '<span class="tag">Paling hemat</span>' : '') + '<div class="d">' + esc(h[0]) + '</div><div class="p">' + esc(h[1]) + '</div><div class="per">sekitar ' + rp(perHari(h)) + ' per hari</div></div>' }).join('')
$('g-plans').insertAdjacentHTML('afterend', BOT.trial ? '<p>Sedang ada <b>trial gratis ' + BOT.trial + ' hari</b>. Bot akan menyebutnya saat di-invite.</p>' : '')
document.querySelectorAll('[data-nomor]').forEach(e => e.textContent = BOT.nomor)

/* salin perintah (satu tempat untuk semua tombol, termasuk hasil pencarian) */
document.addEventListener('click', e => {
  const b = e.target.closest('button[data-copy]'); if (!b) return
  const t = b.dataset.copy; copy(t, 'Disalin: ' + (t.length > 34 ? t.slice(0, 32) + '…' : t).replace(/\n/g, ' '))
})

/* contoh chat transaksi: kata-kata asli dari bot */
const trx = (t, v) => BOT.tpl[t].replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m).split('\n').filter(l => !/\{\w+\}/.test(l)).join('\n').trim()
function bubble(box, t, me) { const d = document.createElement('div'); d.className = 'msg' + (me ? ' me' : ''); d.innerHTML = fmt(t); box.append(d) }
{
  const V = { id: 'TRX-0012', pesanan: 'Netflix 1 bulan', pembeli: '@pembeli', waktu: '10 Des 2026, 14.20 WIB', toko: 'Toko Budi' }
  const box = document.createElement('div'); box.className = 'g-chat'
  const seq = [['.order netflix', 1], [trx('proses', V)], ['.d 25000 via dana', 1], [trx('done', { ...V, nominal: 'Rp 25.000', catatan: 'via dana' })]]
  seq.forEach(s => bubble(box, s[0], s[1]))
  const w = document.createElement('div'); w.className = 'g-chatw'; w.append(box)
  $('g-mocks').append(Object.assign(document.createElement('p'), { className: 'g-cap', textContent: 'Contoh di grup (kata-kata bawaan bot, bisa kamu ubah):' }), w)
}

/* pratinjau gaya list */
{
  const SAMPLE = [{ cat: 'streaming', names: ['netflix', 'spotify'] }, { cat: 'game', names: ['mobile legends', 'free fire'] }, { cat: '', names: ['jasa desain'] }]
  const TIP = '💡 _Ketik *nama produk* untuk rincian • *.order <produk>* untuk beli_'
  const listText = k => {
    const T = TEMA[k], tgl = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); let n = 0
    const head = T.head({ toko: 'Toko Budi', sapa: ['Halo kak, selamat datang! ✨'], tgl, promo: 'Diskon akhir tahun' })
    const blocks = SAMPLE.map(c => T.cat(c.cat || 'lainnya', !!c.cat, c.names.map(name => ({ no: ++n, name, kosong: name === 'free fire' }))))
    return [head, ...blocks, T.note(['Transaksi lewat admin', 'Jam order 08.00–22.00']), TIP].filter(Boolean).join('\n\n')
  }
  const ids = Object.keys(TEMA).filter(k => k !== 'custom'), chat = $('g-theme-chat'), bar = $('g-themes')
  const show = k => {
    chat.innerHTML = ''; bubble(chat, 'list', true); bubble(chat, listText(k))
    bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k))
  }
  ids.forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.textContent = TEMA[k].nama; b.onclick = () => show(k); bar.append(b) })
  show(ids[0])
}

/* checklist setting toko (tersimpan di browser) */
{
  const KEY = 'cz_pd_chk', btns = [...document.querySelectorAll('.g-chk')]; let done = []
  try { done = JSON.parse(localStorage.getItem(KEY) || '[]') } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(done)) } catch (e) {} }
  const paint = () => {
    btns.forEach(b => { const on = done.includes(b.dataset.i); b.setAttribute('aria-pressed', on); b.closest('.g-step').classList.toggle('done', on); b.querySelector('span').textContent = on ? 'Selesai' : 'Tandai selesai' })
    const n = done.length; $('chk-n').textContent = n; $('chk-bar').style.width = (n / btns.length * 100) + '%'; $('chk-reset').hidden = n === 0
    $('chk-msg').textContent = n === btns.length ? 'Semua beres. Tokomu sudah siap jualan!' : n ? 'Lanjut terus, tinggal ' + (btns.length - n) + ' langkah lagi.' : 'Centang tiap langkah yang sudah kamu kerjakan. Progresmu tersimpan di browser ini.'
  }
  btns.forEach(b => b.onclick = () => { const i = b.dataset.i; done = done.includes(i) ? done.filter(x => x !== i) : [...done, i]; save(); paint() })
  $('chk-reset').onclick = () => { done = []; save(); paint() }
  paint()
}

/* pencarian: kumpulkan semua butir, tampilkan sebagai daftar hasil */
const main = $('g-main'), res = $('g-res'), q = $('gq')
const chOf = el => el.closest('.ch')
const idx = [...main.querySelectorAll('[data-si]')].map(el => ({ el, ch: chOf(el), t: el.textContent.toLowerCase().replace(/\s+/g, ' ') }))
const WRAP = { rules: '<ul class="g-rules"></ul>', 'rules member': '<ul class="g-rules member"></ul>', 'rules tech': '<ul class="g-rules tech"></ul>', 'fit g-fit': '<ul class="fit g-fit"></ul>', steps: '<ol class="g-steps"></ol>' }
function cancelSearch(go) {
  q.value = ''; res.hidden = true; main.hidden = false; $('gq-hint').textContent = '13 bab, semua perintah bisa disalin.'
  if (go) requestAnimationFrame(() => { const t = $(go); t && t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }) })
}
function search() {
  const s = q.value.trim().toLowerCase()
  if (!s) return cancelSearch()
  const terms = s.split(/\s+/), hit = idx.filter(x => terms.every(t => x.t.includes(t)))
  main.hidden = true; res.hidden = false
  $('g-rt').textContent = hit.length ? hit.length + ' hasil untuk “' + q.value.trim() + '”' : 'Tidak ada hasil'
  $('gq-hint').textContent = hit.length ? 'Tekan Salin untuk menyalin, atau buka babnya.' : 'Coba kata lain.'
  const list = $('g-rl'); list.innerHTML = ''
  if (!hit.length) { list.innerHTML = '<p class="g-none">Tidak ada yang cocok. Coba kata yang lebih pendek, misalnya <code>nota</code>, <code>anti</code>, atau <code>refund</code>.</p>'; return }
  hit.slice(0, 60).forEach(x => {
    const box = document.createElement('div'); box.className = 'g-hit'
    const n = x.ch.id.replace('bab-', ''), lab = document.createElement('button'); lab.type = 'button'; lab.className = 'g-from'
    lab.textContent = 'Bab ' + n + ' · ' + x.ch.dataset.t + ' →'; lab.onclick = () => cancelSearch(x.ch.id)
    box.append(lab)
    const c = x.el.cloneNode(true); c.querySelectorAll('.g-act').forEach(a => a.remove())
    const w = x.el.dataset.w
    if (w && WRAP[w]) { const wr = document.createElement('div'); wr.innerHTML = WRAP[w]; wr.firstChild.append(c); box.append(wr.firstChild) } else box.append(c)
    list.append(box)
  })
  if (hit.length > 60) list.insertAdjacentHTML('beforeend', '<p class="g-none">Menampilkan 60 hasil pertama. Persempit kata kuncimu untuk hasil yang lebih tepat.</p>')
}
q.addEventListener('input', search)
q.addEventListener('keydown', e => { if (e.key === 'Escape') { cancelSearch(); q.blur() } })
$('g-clear').onclick = () => { cancelSearch(); q.focus() }
function focusSearch(e) { e && e.preventDefault(); $('cari').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); setTimeout(() => q.focus({ preventScroll: true }), reduce ? 0 : 350) }
$('go-search').addEventListener('click', focusSearch)
addEventListener('keydown', e => { if (e.key === '/' && !e.ctrlKey && !e.metaKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) focusSearch(e) })

/* daftar isi: penanda bab yang sedang dibaca */
const tocA = [...document.querySelectorAll('.g-toc a')], chips = [...document.querySelectorAll('#tocm button')], chipBar = document.querySelector('#tocm .cats')
chips.forEach(b => b.onclick = () => { if (res.hidden === false) cancelSearch(b.dataset.go); else $(b.dataset.go).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }) })
tocA.forEach(a => a.addEventListener('click', e => { if (!res.hidden) { e.preventDefault(); cancelSearch(a.getAttribute('href').slice(1)) } }))
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return
  const id = e.target.id
  tocA.forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + id))
  chips.forEach(b => { const on = b.dataset.go === id; b.setAttribute('aria-pressed', on); if (on && chipBar) chipBar.scrollTo({ left: b.offsetLeft - chipBar.clientWidth / 2 + b.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' }) })
  const cur = document.querySelector('.g-toc a[aria-current]'); const tb = document.querySelector('.g-toc')
  if (cur && tb && tb.scrollHeight > tb.clientHeight) tb.scrollTo({ top: cur.offsetTop - tb.clientHeight / 2, behavior: reduce ? 'auto' : 'smooth' })
}), { rootMargin: '-30% 0px -60% 0px' })
document.querySelectorAll('.ch').forEach(c => cio.observe(c))

/* dock HP */
const dockLinks = [...document.querySelectorAll('#dock a[href^="#"]')]
const dio = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && dockLinks.forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id))), { rootMargin: '-45% 0px -50% 0px' })
dockLinks.forEach(a => { const t = document.querySelector(a.getAttribute('href')); t && dio.observe(t) })

/* kemunculan saat scroll, progress bar, header */
const rio = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add('in'); rio.unobserve(e.target) }), { threshold: .06, rootMargin: '0px 0px -4% 0px' })
document.querySelectorAll('[data-r]').forEach(e => rio.observe(e))
const prog = $('prog'), hd = $('top-h'); let tick = false
function onScroll() { tick = false; const y = scrollY, max = document.documentElement.scrollHeight - innerHeight; prog.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')'; hd.classList.toggle('solid', y > 40) }
addEventListener('scroll', () => { if (scrollY < 500) dockLinks.forEach(x => x.removeAttribute('aria-current')); if (!tick) { tick = true; requestAnimationFrame(onScroll) } }, { passive: true }); onScroll()

/* buka bab langsung dari tautan #bab-N atau #cari */
if (location.hash) setTimeout(() => { const t = document.querySelector(location.hash); t && t.scrollIntoView() }, 250)
