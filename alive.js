/* Cizzy Bot — mesh lowpoly bergerak di tiap section + kristal melayang.
   Kanvas transparan di atas latar SVG: hanya cahaya/bayangan facet yang bergerak,
   mengikuti kursor. Hanya section yang terlihat yang digambar (30 fps). */
(() => {
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches
let px = -1e4, py = -1e4
addEventListener('pointermove', e => { px = e.clientX; py = e.clientY }, { passive: true })
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647 })()
const AMP = { wood: [.24, .15], walnut: [.15, .24], sand: [.22, .08], cream: [.32, .06] }   // [terang, gelap]
const kind = el => el.matches('.hero,.band') ? 'wood' : el.matches('.dark') || el.tagName === 'FOOTER' ? 'walnut' : el.matches('.tint') ? 'sand' : 'cream'

class Mesh {
  constructor(sec) {
    this.sec = sec; this.a = AMP[kind(sec)]; this.on = false
    this.c = document.createElement('canvas'); this.c.className = 'pmesh'; this.c.setAttribute('aria-hidden', 'true')
    sec.prepend(this.c); this.x = this.c.getContext('2d'); this.size()
  }
  size() {
    const W = this.sec.clientWidth, H = Math.round(innerHeight)
    if (W === this.W && Math.abs(H - (this.H || 0)) < 120) return
    const d = this.d = Math.min(devicePixelRatio || 1, 1.5), c = this.c
    this.W = W; this.H = H; c.width = W * d; c.height = H * d; c.style.height = H + 'px'
    const pt = parseFloat(getComputedStyle(this.sec).paddingTop) || 0
    c.style.margin = -pt + 'px 0 ' + (pt - H) + 'px'     // tempel di tepi atas section, tidak menambah tinggi
    const C = this.C = W < 700 ? 80 : 110; this.cols = Math.ceil(W / C) + 2; this.rows = Math.ceil(H / C) + 2
    this.p = []; for (let j = 0; j < this.rows; j++) for (let i = 0; i < this.cols; i++) this.p.push([(i - .5 + (rnd() - .5) * .7) * C, (j - .5 + (rnd() - .5) * .7) * C, rnd() * 6.28, rnd() * 6.28])
    this.ph = []; for (let k = 0; k < this.cols * this.rows * 2; k++) this.ph.push(rnd() * 6.28)
    this.draw(0)
  }
  draw(t) {
    const { x, d, C, cols, rows, a } = this, T = t / 1000, r = this.c.getBoundingClientRect(), mx = px - r.left, my = py - r.top
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, this.W, this.H)
    const q = this.p.map(p => [p[0] + Math.sin(T * .7 + p[2]) * C * .1, p[1] + Math.cos(T * .6 + p[3]) * C * .1])
    let k = 0
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
      const A = q[j * cols + i], B = q[j * cols + i + 1], D = q[(j + 1) * cols + i], E = q[(j + 1) * cols + i + 1]
      for (const tr of (i + j) & 1 ? [[A, B, D], [B, E, D]] : [[A, B, E], [A, E, D]]) {
        const cx = (tr[0][0] + tr[1][0] + tr[2][0]) / 3, cy = (tr[0][1] + tr[1][1] + tr[2][1]) / 3
        let v = Math.sin(T * .9 + this.ph[k++] + cx * .006 + cy * .004)
        v += Math.max(0, 1 - Math.hypot(cx - mx, cy - my) / 280) * 1.4
        x.fillStyle = v > 0 ? 'rgba(255,238,205,' + Math.min(v, 1) * a[0] + ')' : 'rgba(40,10,0,' + -v * a[1] + ')'
        x.beginPath(); x.moveTo(tr[0][0], tr[0][1]); x.lineTo(tr[1][0], tr[1][1]); x.lineTo(tr[2][0], tr[2][1]); x.fill()
      }
    }
  }
}
const meshes = [...document.querySelectorAll('main>section,footer')].map(s => new Mesh(s))
const io = new IntersectionObserver(es => es.forEach(e => { meshes.find(m => m.sec === e.target).on = e.isIntersecting }))
meshes.forEach(m => io.observe(m.sec))
let last = 0, busy = 0
addEventListener('scroll', () => { busy = performance.now() + 140 }, { passive: true })
const gap = innerWidth < 900 ? 50 : 33
const loop = t => { requestAnimationFrame(loop); if (t - last < gap || t < busy || document.hidden) return; last = t; meshes.forEach(m => m.on && m.draw(t)) }
if (!reduce) requestAnimationFrame(loop)
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => meshes.forEach(m => m.size()), 150) })

/* kristal lowpoly melayang di hero & band */
const SH = ['polygon(50% 0,100% 100%,0 100%)', 'polygon(50% 0,100% 40%,50% 100%,0 40%)', 'polygon(20% 0,100% 30%,70% 100%,0 70%)', 'polygon(30% 0,100% 20%,80% 100%,0 60%)']
const COL = ['#f7cd94', '#c9783a', '#9cc6ff', '#fff1d9', '#e8a45c', '#2b6fe8']
function floaters(sec, n) {
  const w = document.createElement('div'); w.className = 'fls'; w.setAttribute('aria-hidden', 'true')
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i'), z = 18 + rnd() * 44, c = COL[i % COL.length]
    s.style.cssText = 'left:' + (rnd() * 96).toFixed(1) + '%;top:' + (rnd() * 90).toFixed(1) + '%;width:' + z + 'px;height:' + z * (.9 + rnd() * .5) + 'px;clip-path:' + SH[i % 4] +
      ';background:linear-gradient(' + Math.round(rnd() * 360) + 'deg,' + c + ' 50%,color-mix(in srgb,' + c + ',#3b1d0d 32%) 50%);--t:' + (5 + rnd() * 6).toFixed(1) + 's;--dl:' + (-rnd() * 8).toFixed(1) + 's;--r:' + Math.round(10 + rnd() * 35) + 'deg'
    w.append(s)
  }
  sec.append(w)
}
floaters(document.querySelector('.hero'), 9); floaters(document.querySelector('.band'), 6)
})()
