/* Animasi scroll tambahan. Mati otomatis jika pengguna memilih "kurangi gerakan". */
(() => {
if (matchMedia('(prefers-reduced-motion:reduce)').matches) return
const q = (s, r = document) => [...r.querySelectorAll(s)]

/* 1. Variasi arah muncul */
const io = new IntersectionObserver(es => {
  let n = 0
  es.forEach(e => {
    if (!e.isIntersecting) return
    const el = e.target, c = 'fx-' + el.dataset.fx
    io.unobserve(el); el.style.setProperty('--fd', Math.min(n++, 6) * .07 + 's')
    el.classList.remove('fx-wait'); el.classList.add(c)
    el.addEventListener('animationend', function end(ev) { if (ev.target !== el) return; el.classList.remove(c); el.removeEventListener('animationend', end) })
  })
}, { threshold: .1 })
function fx(sel, types, root) {
  q(sel, root).forEach((el, i) => { if (el.dataset.fx) return; el.dataset.fx = types[i % types.length]; el.classList.add('fx-wait'); io.observe(el) })
}
fx('.cmd', ['left', 'right'])
fx('.log li', ['left'])
fx('.fit li .ic', ['drop'])
fx('.plan .p', ['pop'])
fx('.how li>b', ['left'])
fx('.foot-logo', ['pop'])
fx('.sgrid b', ['drop'])
fx('.band .cta .btn', ['pop'])
/* daftar perintah digambar ulang saat dicari atau difilter */
const cmds = document.getElementById('cmds')
new MutationObserver(() => fx('.cmd', ['left', 'right'], cmds)).observe(cmds, { childList: true })

/* 2. Pita berjalan */
const rib = document.createElement('div'); rib.className = 'ribbon'; rib.setAttribute('aria-hidden', 'true')
const words = ['Katalog otomatis', 'Order cepat', 'Nota', 'Rekap omset', 'Anti-spam', 'Stiker', 'Welcome member']
rib.innerHTML = '<div>' + words.concat(words, words).map(w => '<span>' + w + '</span>').join('') + '</div>'
document.querySelector('.stats').after(rib)
const track = rib.firstChild

/* 3. Kristal parallax */
const layers = q('#fitur,#harga,#update').map((sec, k) => {
  const w = document.createElement('div'); w.className = 'fls plx'; w.setAttribute('aria-hidden', 'true')
  for (let i = 0; i < 3; i++) {
    const s = document.createElement('i'), z = 22 + i * 12
    s.style.cssText = 'left:' + [4, 90, 78][(i + k) % 3] + '%;top:' + (12 + i * 30) + '%;width:' + z + 'px;height:' + z + 'px;background:' + ['#c9783a', '#2b6fe8', '#e8a45c'][i] + ';clip-path:polygon(50% 0,100% 40%,60% 100%,0 60%);animation:none;rotate:' + (i * 35 + k * 20) + 'deg'
    w.append(s)
  }
  sec.append(w); return { sec, w }
})

/* 4. Tombol ke atas dengan cincin progres */
const up = document.createElement('button'); up.className = 'up'; up.type = 'button'; up.setAttribute('aria-label', 'Kembali ke atas')
up.innerHTML = '<span>↑</span>'; up.onclick = () => scrollTo({ top: 0, behavior: 'smooth' }); document.body.append(up)

/* 5. Satu loop untuk semua efek yang mengikuti scroll */
const copy = document.querySelector('.hero .copy'), steps = document.getElementById('steps')
let wait = false, last = scrollY, drift = 0
function paint() {
  wait = false
  const y = scrollY, H = innerHeight, max = document.documentElement.scrollHeight - H
  drift += Math.abs(y - last); last = y
  /* baca semua posisi dulu, baru tulis */
  const c = copy.getBoundingClientRect(), r = rib.getBoundingClientRect(), s = steps.getBoundingClientRect(), ls = layers.map(l => l.sec.getBoundingClientRect())
  const out = Math.max(0, Math.min(1, 1 - c.bottom / (H * .55)))
  copy.style.opacity = 1 - out * .85; copy.style.translate = '0 ' + (out * 40).toFixed(1) + 'px'
  if (r.bottom > 0 && r.top < H) track.style.translate = -((drift * .45) % (track.scrollWidth / 3)).toFixed(1) + 'px 0'
  steps.style.setProperty('--p', Math.max(0, Math.min(1, (H * .6 - s.top) / s.height)).toFixed(3))
  ls.forEach((b, i) => { if (b.bottom > 0 && b.top < H) layers[i].w.style.translate = '0 ' + ((b.top - H / 2) * .14).toFixed(1) + 'px' })
  up.classList.toggle('on', y > H); up.style.setProperty('--p', max > 0 ? (y / max).toFixed(3) : 0)
}
addEventListener('scroll', () => { if (!wait) { wait = true; requestAnimationFrame(paint) } }, { passive: true })
paint()

/* 6. Percikan serpihan saat tombol ditekan */
addEventListener('pointerdown', e => {
  if (!e.target.closest('.btn')) return
  for (let i = 0; i < 7; i++) {
    const p = document.createElement('i'), a = i / 7 * 6.28
    p.className = 'shard'; p.style.left = e.clientX - 6 + 'px'; p.style.top = e.clientY - 6 + 'px'
    if (i % 2) p.style.background = '#2b6fe8'
    document.body.append(p)
    p.animate([{ opacity: 1 }, { translate: Math.cos(a) * 55 + 'px ' + Math.sin(a) * 55 + 'px', rotate: '220deg', scale: .2, opacity: 0 }], { duration: 550, easing: 'ease-out' }).onfinish = () => p.remove()
  }
})
})()

/* Scroll 3D: kartu rebah saat masuk dari bawah, lalu berdiri di tengah layar. */
;(() => {
if (matchMedia('(prefers-reduced-motion:reduce)').matches) return
const SEL = '.sgrid>div,.fit li,.plan,.how li,.cmd,.log li,.hero .phone,.hero .chip', live = new Set()
let wait = false
function paint() {
  wait = false
  const H = innerHeight
  const list = [...live].map(el => [el, el.getBoundingClientRect()])
  list.forEach(([el, r]) => {
    let rx, z
    if (el.closest('.hero')) {   // hero: mulai miring, tegak saat di-scroll
      const p = Math.max(0, 1 - scrollY / (H * .6))
      rx = p * 18; z = el.classList.contains('chip') ? p * 70 : 0
    } else {
      const t = Math.max(-1, Math.min(1, (r.top + r.height / 2 - H * .6) / (H * .45)))
      const k = t > 0 ? t : t < -.6 ? t + .6 : 0
      rx = k * 55; z = -Math.abs(k) * 120
    }
    el.style.setProperty('--rx', rx.toFixed(1) + 'deg'); el.style.setProperty('--z', z.toFixed(0) + 'px')
  })
}
const req = () => { if (!wait) { wait = true; requestAnimationFrame(paint) } }
const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? live.add(e.target) : live.delete(e.target)); req() }, { rootMargin: '80px' })
const add = () => document.querySelectorAll(SEL).forEach(el => { if (!el.classList.contains('t3')) { el.classList.add('t3'); io.observe(el) } })
add()
new MutationObserver(() => { live.forEach(el => el.isConnected || live.delete(el)); add() }).observe(document.getElementById('cmds'), { childList: true })
addEventListener('scroll', req, { passive: true }); addEventListener('resize', req)
})()
