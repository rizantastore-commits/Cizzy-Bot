/* Video promo: suara nyala otomatis.
   Browser sering memblokir autoplay bersuara. Kalau diblokir, video diputar tanpa suara
   lalu suara dinyalakan pada klik / tap / tombol keyboard pertama di mana saja. */
;(() => {
const box = document.getElementById('pv'), v = document.getElementById('pvv'), b = document.getElementById('pvb')
if (!v) return
const EV = ['pointerup', 'touchend', 'click', 'keydown']
let waiting = false, seen = true

const label = () => {
  const on = !v.muted
  b.textContent = on ? '🔊 Suara nyala' : '🔇 Suara mati'
  b.title = on ? 'Matikan suara' : 'Nyalakan suara'; b.setAttribute('aria-label', b.title)
  b.setAttribute('aria-pressed', on)
}
const stopWaiting = () => { waiting = false; EV.forEach(e => removeEventListener(e, first, true)) }
const soundOn = restart => {
  v.muted = false; v.volume = 1
  if (restart) v.currentTime = 0
  return v.play().then(() => { stopWaiting(); if (!seen) v.pause(); label() })
}
const mutedFallback = () => { v.muted = true; v.play().catch(() => {}); label() }
function first(e) {
  if (!waiting || b.contains(e.target)) return
  soundOn(true).catch(mutedFallback)
}

/* 1. coba langsung bersuara, 2. kalau ditolak, tunggu interaksi pertama */
soundOn(false).catch(() => {
  waiting = true
  EV.forEach(e => addEventListener(e, first, true))
  mutedFallback()
})

const toggle = () => {
  if (v.muted || v.paused) soundOn(waiting).catch(mutedFallback)
  else { v.muted = true; label() }
  stopWaiting()   // pilihan pengunjung dihormati
}
b.addEventListener('click', toggle)
v.addEventListener('click', () => { if (!waiting) toggle() })
;['play', 'pause', 'volumechange'].forEach(e => v.addEventListener(e, label))

/* video terlewat saat di-scroll: jeda. Kembali terlihat: lanjut lagi */
new IntersectionObserver(([en]) => {
  seen = en.isIntersecting
  if (!seen) v.pause()
  else if (!document.hidden) v.play().catch(() => {})
}, { threshold: .2 }).observe(box)

/* jeda saat pindah tab */
let resume = false
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { resume = !v.paused; v.pause() }
  else if (resume && seen) v.play().catch(() => {})
})
})()

/* Efek 3D: layar miring mengikuti mouse / jari, dan tegak pelan saat di-scroll */
;(() => {
const tv = document.getElementById('tv')
if (!tv || matchMedia('(prefers-reduced-motion:reduce)').matches) return
const el = tv.firstElementChild
const tilt = (rx, ry) => { el.style.setProperty('--rx', rx.toFixed(1) + 'deg'); el.style.setProperty('--ry', ry.toFixed(1) + 'deg') }
tv.addEventListener('pointermove', e => {
  const r = tv.getBoundingClientRect()
  tilt((.5 - (e.clientY - r.top) / r.height) * 12, ((e.clientX - r.left) / r.width - .5) * 16)
})
const rest = () => tilt(Math.max(0, 1 - scrollY / 400) * 4, innerWidth > 900 ? 9 * Math.max(0, 1 - scrollY / 400) : 0)
;['pointerleave', 'pointerup', 'pointercancel'].forEach(e => tv.addEventListener(e, rest))
addEventListener('scroll', rest, { passive: true })
rest()
})()

/* animasi muncul untuk bagian contoh chat */
;(() => {
const st = document.getElementById('stage')
if (!st) return
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { st.classList.add('in'); o.disconnect() } }, { threshold: .25 }).observe(st)
})()
