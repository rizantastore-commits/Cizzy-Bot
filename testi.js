/* Testimoni di situs: member kirim sendiri, tampil setelah disetujui admin (lihat tab Testimoni di admin).
   Tanpa API_URL (mode demo) data disimpan di browser ini, sama dengan dashboard admin demo. */
(() => {
const $ = id => document.getElementById(id)
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const API = String((window.ADMIN_CONFIG || {}).API_URL || '').trim(), DK = 'cz_demo_testi'
const BN = typeof BOT !== 'undefined' ? BOT.nama : 'bot'
const SAMPLE = [{ id: 't1', nama: 'Rina', grup: 'Rina Store Official', bintang: 5, isi: 'Order masuk langsung ditag, nota rapi, rekap omset jalan sendiri. Hemat waktu banget buat jaga toko.', status: 'Tampil', dibuat: '2026-12-01T10:00:00' }, { id: 't2', nama: 'Budi', grup: 'Budi Premium Apps', bintang: 5, isi: 'Katalog otomatis bikin pembeli nggak nanya berulang. Anti link dan anti spamnya juga ampuh.', status: 'Tampil', dibuat: '2026-12-03T10:00:00' }, { id: 't3', nama: 'Sari', grup: 'Top Up Sari', bintang: 4, isi: 'Mudah dipakai, admin responsif kalau ada kendala. Harga sewanya masuk akal.', status: 'Tampil', dibuat: '2026-12-05T10:00:00' }, { id: 't4', nama: 'Andi', grup: 'Andi Shop', bintang: 5, isi: 'Baru coba seminggu sudah kerasa bedanya, transaksi jadi lebih tertata.', status: 'Menunggu', dibuat: '2026-12-09T10:00:00' }]
const local = () => { try { const v = JSON.parse(localStorage.getItem(DK)); if (Array.isArray(v)) return v } catch (e) {} return SAMPLE }

async function call(action, data) {
  if (!API) {
    if (action === 'testiList') return { rows: local().filter(t => t.status === 'Tampil').reverse() }
    const a = local(); a.push({ ...data, id: 't' + Date.now(), status: 'Menunggu', dibuat: new Date().toISOString() }); localStorage.setItem(DK, JSON.stringify(a)); return {}
  }
  let j
  try { j = await (await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, data }) })).json() }
  catch (e) { throw new Error('Tidak bisa terhubung. Coba lagi sebentar lagi.') }
  if (!j.ok) throw new Error(j.error || 'Terjadi kesalahan')
  return j
}

/* kartu menggantung: tali + penjepit, ayunan beda-beda tiap kartu */
function render(list) {
  const rail = $('rail')
  const add = '<figure class="hc add" style="--r:2deg;--len:44px;--t:4.4s;--d:0s"><button type="button" class="card addc"><span class="pen" aria-hidden="true">✍️</span><b>Giliran kamu</b><small>' + (list.length ? 'Ceritakan pengalamanmu, cuma 1 menit' : 'Belum ada testimoni. Jadilah yang pertama!') + '</small></button></figure>'
  rail.innerHTML = add + list.map((t, i) => {
    const n = Math.min(5, Math.max(1, Math.round(+t.bintang) || 5)), name = String(t.nama || '?').trim()
    const r = (1.5 + (i * 37 % 17) / 10).toFixed(1), len = 34 + (i * 53 % 7) * 9, dur = (3.6 + (i * 29 % 11) / 5).toFixed(1), dl = (-(i * 41 % 13) / 3).toFixed(1)
    return '<figure class="hc" style="--r:' + r + 'deg;--len:' + len + 'px;--t:' + dur + 's;--d:' + dl + 's"><div class="card"><div class="stars" role="img" aria-label="' + n + ' dari 5 bintang">' + '★'.repeat(n) + '<i>' + '★'.repeat(5 - n) + '</i></div><blockquote>“' + esc(t.isi) + '”</blockquote><figcaption><span class="ini">' + esc(name[0] || '?').toUpperCase() + '</span><span><b>' + esc(name) + '</b><small>' + esc(t.grup || 'Pengguna ' + BN) + '</small></span></figcaption></div></figure>'
  }).join('')
  /* ayunan hanya jalan untuk kartu yang terlihat (hemat baterai & scroll tetap mulus di HP) */
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('run', e.isIntersecting)), { rootMargin: '60px' }); rail.querySelectorAll('.hc').forEach(c => io.observe(c)) }
  else rail.querySelectorAll('.hc').forEach(c => c.classList.add('run'))
}
call('testiList').then(j => render(j.rows || [])).catch(() => { $('rail').innerHTML = '<p class="tnone">Testimoni belum bisa dimuat.</p>' })

/* form kirim testimoni */
const dlg = $('tdlg'), form = $('tf'), err = $('t-err')
let rate = 5
const setRate = v => { rate = v; $('t-rate').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v <= v)) }
$('t-rate').innerHTML = [1, 2, 3, 4, 5].map(v => '<button type="button" data-v="' + v + '" aria-label="' + v + ' bintang">★</button>').join('')
$('t-rate').onclick = e => { const b = e.target.closest('button'); if (b) setRate(+b.dataset.v) }
$('t-isi').oninput = () => $('t-cnt').textContent = $('t-isi').value.length + '/400'
const done = document.createElement('div'); done.className = 'tdone'; done.hidden = true
done.innerHTML = '<h2>Terima kasih! 🙏</h2><p>Testimonimu sudah terkirim dan menunggu persetujuan admin. Kalau disetujui, akan tampil di sini.</p><div class="tact"><button type="button" class="btn" data-x>Tutup</button></div>'
dlg.append(done)
const QK = ['Order jadi tertata rapi', 'Admin responsif', 'Hemat waktu jaga toko', 'Fitur lengkap', 'Harga terjangkau', 'Mudah dipakai']
$('t-qk').innerHTML = QK.map(q => '<button type="button">' + q + '</button>').join('')
$('t-qk').onclick = e => { const b = e.target.closest('button'); if (!b) return; const v = $('t-isi'), x = (v.value.trim() ? v.value.trim().replace(/[.!]?$/, '.') + ' ' : '') + b.textContent + '.'; v.value = x.slice(0, 400); v.oninput(); v.focus() }
const openForm = () => { form.reset(); setRate(5); $('t-cnt').textContent = '0/400'; err.hidden = true; form.hidden = false; done.hidden = true; try { $('t-nama').value = localStorage.getItem('cz_tname') || '' } catch (e) {} dlg.showModal(); ($('t-nama').value ? $('t-isi') : $('t-nama')).focus() }
$('tw').onclick = openForm
$('rail').addEventListener('click', e => { if (e.target.closest('.addc')) openForm() })
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-x]')) dlg.close() })
form.onsubmit = async e => {
  e.preventDefault(); err.hidden = true
  const d = { nama: $('t-nama').value.trim(), grup: $('t-grup').value.trim(), bintang: rate, isi: $('t-isi').value.trim(), web: $('t-web').value }
  const bad = !d.nama ? 'Nama wajib diisi.' : d.isi.length < 10 ? 'Testimoni minimal 10 karakter.' : ''
  if (bad) { err.textContent = bad; err.hidden = false; return }
  const b = $('t-send'); b.disabled = true; b.textContent = 'Mengirim…'
  try { await call('testiAdd', d); try { localStorage.setItem('cz_tname', d.nama) } catch (e) {} form.hidden = true; done.hidden = false }
  catch (x) { err.textContent = x.message; err.hidden = false }
  finally { b.disabled = false; b.textContent = 'Kirim testimoni' }
}
})()
