/* Lencana status bot di header. Membaca aksi publik "botStatus" dari Apps Script (Code.gs).
   Bot yang mengirim denyut tiap ±2 menit; denyut basi (>5 menit) = Offline.
   Tanpa API_URL (mode demo) lencana disembunyikan. */
(() => {
const el = document.getElementById('bs')
const API = String((window.ADMIN_CONFIG || {}).API_URL || '').trim()
if (!el || !API) return
const t = el.querySelector('.t'), u = el.querySelector('.u')
const dur = ms => {
  const m = Math.floor(ms / 60000)
  if (m < 60) return Math.max(m, 1) + ' menit'
  const h = Math.floor(m / 60)
  if (h < 24) return h + ' jam'
  const d = Math.floor(h / 24), j = h % 24
  return d + ' hari' + (j ? ' ' + j + ' jam' : '')
}
function set(s, text, extra, tip) {
  el.hidden = false; el.dataset.s = s; t.textContent = text; u.textContent = extra || ''
  el.title = tip || ''
}
async function cek() {
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 9000)
  try {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'botStatus' }), signal: ctl.signal })
    const j = await r.json()
    if (!j.ok) throw new Error('x')
    if (j.online) {
      const lama = j.since ? dur(Date.now() - j.since) : ''
      set('on', 'Bot online', lama, 'Bot aktif' + (lama ? ' sejak ' + lama + ' lalu' : '') + (j.aktif ? ' • ' + j.aktif + ' grup aktif' : ''))
    } else {
      set('off', 'Bot offline', '', j.last ? 'Terakhir terlihat ' + dur(Date.now() - j.last) + ' lalu' : 'Belum ada kabar dari bot')
    }
  } catch (e) {
    if (el.dataset.s === 'load') el.hidden = true      // gagal di awal: jangan tampilkan lencana yang salah
    else set('unk', 'Status tidak terbaca', '', 'Gagal menghubungi server status')
  } finally { clearTimeout(to) }
}
let timer = null
const mulai = () => { cek(); clearInterval(timer); timer = setInterval(cek, 90000) }
document.addEventListener('visibilitychange', () => { if (document.hidden) clearInterval(timer); else mulai() })
mulai()
})()
