/* toys.js: the Ishq charm chain and the writing surface in Nexor Education */
(() => {
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fit = c => { const d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight; c.width = w * d; c.height = h * d; const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return [g, w, h]; };

  /* silver sprites, drawn once */
  const sprite = (s, fn) => { const c = document.createElement('canvas'); c.width = c.height = s * 3; const g = c.getContext('2d'); g.scale(3, 3); g.translate(s / 2, s / 2); fn(g); c.s = s; return c; };
  const silver = (g, r) => { const m = g.createRadialGradient(-r * .35, -r * .42, r * .05, 0, 0, r * 1.05); m.addColorStop(0, '#ffffff'); m.addColorStop(.22, '#e8ebec'); m.addColorStop(.55, '#a8abac'); m.addColorStop(.8, '#6b6e6f'); m.addColorStop(1, '#c8cbcc'); return m; };
  const plate = g => { const m = g.createLinearGradient(-20, -24, 20, 24); m.addColorStop(0, '#f9fcfd'); m.addColorStop(.35, '#c2c5c6'); m.addColorStop(.52, '#f5f8f9'); m.addColorStop(.75, '#8c8f90'); m.addColorStop(1, '#d7dadb'); return m; };
  const heart = (g, r) => { g.beginPath(); g.moveTo(0, r); g.bezierCurveTo(-r * 1.9, -r * .2, -r * .8, -r * 1.35, 0, -r * .45); g.bezierCurveTo(r * .8, -r * 1.35, r * 1.9, -r * .2, 0, r); };
  const bail = g => { g.strokeStyle = '#797c7d'; g.lineWidth = 3.4; g.beginPath(); g.arc(0, -27, 5.5, 0, TAU); g.stroke(); g.strokeStyle = '#eff2f3'; g.lineWidth = 1.4; g.beginPath(); g.arc(-.6, -27.6, 5.5, 2.6, 5.4); g.stroke(); };
  const disc = (g, fn) => { g.fillStyle = '#5c5f60'; g.beginPath(); g.arc(1, 1.6, 23, 0, TAU); g.fill(); g.fillStyle = plate(g); g.beginPath(); g.arc(0, 0, 22.5, 0, TAU); g.fill(); g.strokeStyle = '#757879'; g.lineWidth = 1.1; g.beginPath(); g.arc(0, 0, 19, 0, TAU); g.stroke(); fn(g); };
  const CHARMS = {
    heart: g => { heart(g, 24); g.fillStyle = plate(g); g.fill(); g.lineWidth = 1.2; g.strokeStyle = '#6b7074'; g.stroke(); heart(g, 18.5); const m = g.createRadialGradient(-7, -9, 1, 0, -2, 27); m.addColorStop(0, '#e98a9a'); m.addColorStop(.22, '#b01f3f'); m.addColorStop(.62, '#6d0a22'); m.addColorStop(1, '#2c030d'); g.fillStyle = m; g.fill(); g.lineWidth = 1.3; g.strokeStyle = '#4d5357'; g.stroke(); g.save(); heart(g, 18.5); g.clip(); g.globalAlpha = .5; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-8.5, -8, 5, 2.6, -.7, 0, TAU); g.fill(); g.globalAlpha = .16; g.beginPath(); g.ellipse(6, 9, 12, 5, -.7, 0, TAU); g.fill(); g.restore(); },
    star: g => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? 11.5 : 25; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = plate(g); g.stroke(); g.fillStyle = plate(g); g.fill(); g.strokeStyle = '#797c7d'; g.lineWidth = .9; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 24, Math.sin(a) * 24); g.stroke(); } },
    moon: g => { g.beginPath(); g.arc(0, 0, 23, .7, 5.1); g.arc(9, -2, 17, 4.75, 1.05, true); g.closePath(); g.fillStyle = plate(g); g.fill(); g.strokeStyle = '#6b6e6f'; g.lineWidth = 1.3; g.stroke(); g.fillStyle = silver(g, 5); g.save(); g.translate(9, 0); g.fillStyle = silver(g, 4.6); g.beginPath(); g.arc(0, 0, 4.6, 0, TAU); g.fill(); g.restore(); },
    camera: g => disc(g, () => { g.fillStyle = '#494c4d'; g.beginPath(); g.rect(-12, -6, 24, 15); g.rect(-5, -10, 10, 5); g.fill(); g.fillStyle = '#e8ebec'; g.beginPath(); g.arc(0, 1.500, 5.5, 0, TAU); g.fill(); g.fillStyle = '#494c4d'; g.beginPath(); g.arc(0, 1.5, 3, 0, TAU); g.fill(); }),
    bike: g => disc(g, () => { g.strokeStyle = '#494c4d'; g.lineWidth = 1.9; g.lineJoin = 'round'; for (const x of [-8, 8]) { g.beginPath(); g.arc(x, 4, 5.8, 0, TAU); g.stroke(); } g.beginPath(); g.moveTo(-8, 4); g.lineTo(-3, -5); g.lineTo(5.5, -5); g.lineTo(0, 4); g.lineTo(-8, 4); g.moveTo(-4.5, -8); g.lineTo(0, 4); g.moveTo(8, 4); g.lineTo(5, -9); g.lineTo(8.5, -9); g.moveTo(-7, -8); g.lineTo(-2, -8); g.stroke(); }),
    letter: g => disc(g, () => { g.fillStyle = '#3d434a'; g.font = '31px Italiana, Didot, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('E', 0, 1.5); g.strokeStyle = '#3d434a'; g.lineWidth = 1; g.strokeText('E', 0, 1.5); })
  };

  class Chain {
    constructor(canvas, still) {
      this.c = canvas; this.still = still; this.beads = new Map(); this.ball = sprite(24, g => { g.fillStyle = silver(g, 11); g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fill(); });
      this.art = {}; for (const k in CHARMS) this.art[k] = sprite(68, g => { g.translate(0, 4); CHARMS[k](g); bail(g); });
      this.size(); new ResizeObserver(() => this.size()).observe(canvas);
      ['heart', 'letter', 'star'].forEach(k => this.add(k, true)); for (let i = 0; i < 90; i++) this.step(1 / 60); this.draw();
    }
    size() {
      const w = this.c.clientWidth, h = this.c.clientHeight; if (!w || (w === this.w && h === this.h)) return; [this.g, this.w, this.h] = fit(this.c);
      const n = this.n = Math.round(clamp(w / 23, 22, 58)), x0 = -30, x1 = w + 30, y0 = this.y0 = 34, sag = this.sag = w < 700 ? clamp(h - 128, 84, 148) : Math.min(clamp(h * .27, 120, 230), h - 160);
      this.p = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + sag * 4 * t * (1 - t); return { x, y, ox: x, oy: y }; });
      let L = 0; for (let i = 1; i <= n; i++) L += Math.hypot(this.p[i].x - this.p[i - 1].x, this.p[i].y - this.p[i - 1].y); this.seg = L / n;
      const old = [...this.beads.values()]; this.beads.clear(); old.forEach(b => this.place(b));
      if (this.ready) this.draw(); this.ready = true;
    }
    free() { const m = Math.round(this.n / 2), out = [m]; const gap = this.w < 700 ? 3 : 3; for (let i = 1; i < this.n; i++) { out.push(m + i * gap, m - i * gap); } return out.filter(i => i > 1 && i < this.n - 1 && !this.beads.has(i)); }
    place(b) { const f = this.free(); if (!f.length) { const k = this.beads.keys().next().value; this.beads.delete(k); f.push(k); } this.beads.set(f[0], b); return f[0]; }
    add(kind, quiet) { const b = { kind, a: 0, v: 0, s: quiet ? 1 : 0, sv: 0 }, i = this.place(b); if (!quiet) { this.p[i].oy = this.p[i].y - 9; b.v = (Math.random() - .5) * 8; this.wake = 1; if (this.still) { b.s = 1; this.draw(); } } }
    clear() { this.beads.clear(); this.draw(); }
    push(x, y, dx, dy) { for (const p of this.p) { const d = Math.hypot(p.x - x, p.y - y); if (d < 64) { const f = (1 - d / 64) * .34; p.x += clamp(dx, -40, 40) * f; p.y += clamp(dy, -40, 40) * f; } } for (const [i, b] of this.beads) { const p = this.p[i]; if (Math.hypot(p.x - x, p.y + 40 - y) < 56) b.v -= clamp(dx, -30, 30) * .22; } }
    step() {
      const { p, n, seg } = this;
      for (let i = 1; i < n; i++) { const q = p[i], vx = (q.x - q.ox) * .985, vy = (q.y - q.oy) * .985; q.ox = q.x; q.oy = q.y; q.x += vx; q.y += vy + (this.beads.has(i) ? .42 : .3); }
      for (let k = 0; k < 14; k++) for (let i = 1; i <= n; i++) { const a = p[i - 1], b = p[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - seg) / d * .5; if (i > 1) { a.x += dx * f; a.y += dy * f; } if (i < n) { b.x -= dx * f; b.y -= dy * f; } }
      for (const [i, b] of this.beads) { const ax = p[i].x - p[i].ox; b.v += (-Math.sin(b.a) * .055 - ax * .012) * 1; b.v *= .975; b.a += b.v * .06 + 0; b.a = clamp(b.a, -1.6, 1.6); b.sv += (1 - b.s) * .16; b.sv *= .72; b.s += b.sv; }
    }
    draw() {
      const { g, p, n } = this; g.clearRect(0, 0, this.w, this.h); g.lineJoin = g.lineCap = 'round';
      const path = () => { g.beginPath(); g.moveTo(p[0].x, p[0].y); for (let i = 1; i < n; i++) g.quadraticCurveTo(p[i].x, p[i].y, (p[i].x + p[i + 1].x) / 2, (p[i].y + p[i + 1].y) / 2); g.stroke(); };
      g.save(); g.translate(5, 12); g.globalAlpha = .12; g.strokeStyle = '#26343a'; g.lineWidth = 7; path(); g.restore();
      g.strokeStyle = '#59626a'; g.lineWidth = 6.6; path(); g.strokeStyle = '#a3abb2'; g.lineWidth = 5; path();
      g.setLineDash([1.7, 2.5]); g.lineCap = 'butt'; g.strokeStyle = '#eef1f3'; g.lineWidth = 4.8; path(); g.setLineDash([]); g.lineCap = 'round';
      g.save(); g.translate(-.8, -1.6); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.1; path(); g.restore();
      for (const [i, b] of this.beads) {
        const q = p[i], art = this.art[b.kind], S = (this.w < 700 ? 80 : 96) * b.s;
        for (const j of [i - 1, i + 1]) if (p[j] && !this.beads.has(j)) g.drawImage(this.ball, p[j].x - 13, p[j].y - 13, 26, 26);
        g.save(); g.translate(q.x, q.y); g.rotate(b.a);
        g.save(); g.globalAlpha = .14; g.fillStyle = '#26343a'; g.beginPath(); g.ellipse(9, 54, 27 * b.s, 28 * b.s, 0, 0, TAU); g.fill(); g.restore();
        g.drawImage(art, -S / 2, -6, S, S); g.restore();
        g.drawImage(this.ball, q.x - 10, q.y - 10, 20, 20);
      }
    }
    tick() { this.step(); this.draw(); }
    static icon(kind) { const s = sprite(68, g => { g.translate(0, 4); CHARMS[kind](g); bail(g); }); return s; }
  }
  Chain.kinds = Object.keys(CHARMS);

  /* a broad-nibbed pen: strokes swell and thin with direction and speed, shine like wet silver, then slowly dry away */
  class Ink {
    constructor(canvas, still) { Object.assign(this, { c: canvas, still, lines: [], t: 0 }); this.size(); new ResizeObserver(() => this.size()).observe(canvas); }
    size() { const w = this.c.clientWidth, h = this.c.clientHeight; if (!w || (w === this.w && Math.abs(h - this.h) < 4)) return; [this.g, this.w, this.h] = fit(this.c); this.lines = []; }
    start(x, y) { this.lines.push(this.cur = { p: [[x, y, .7]], end: 0 }); if (this.lines.length > 60) this.lines.shift(); }
    move(x, y) { const l = this.cur; if (!l) return; const q = l.p[l.p.length - 1], sx = q[0] + (x - q[0]) * .55, sy = q[1] + (y - q[1]) * .55, d = Math.hypot(sx - q[0], sy - q[1]); if (d < 1.6) return; const a = Math.atan2(sy - q[1], sx - q[0]), nib = .1 + .9 * Math.pow(Math.max(0, Math.sin(a - .25)), 1.3), w = clamp(4.3 * nib * (1.15 - d / 120), .55, 4.3); l.p.push([sx, sy, q[2] + (w - q[2]) * .22]); if (this.still) this.draw(); }
    stop() { if (this.cur) { this.cur.end = this.t; this.cur = null; } }
    flourish(x, y, w) { this.auto = { x, y, w, t: 0 }; this.start(x, y); this.cur.own = true; }
    wipe() { this.lines.forEach(l => l.end = Math.min(l.end || this.t, this.t - 11)); if (this.still) { this.lines = []; this.draw(); } }
    tick(dt) { this.t += dt; const a = this.auto; if (a) { if (!this.cur || !this.cur.own) this.auto = null; else for (let i = 0; i < 4; i++) { a.t += dt / 4; const q = Math.min(1, a.t / 4.6), h = 50 * Math.min(1, q * 9, (1 - q) * 7), k = q * Math.PI * 2 * 10, px = a.x + q * a.w - Math.sin(k) * h * .34 + (1 - Math.cos(k)) * h * .42, py = a.y - (1 - Math.cos(k)) * h * .78; this.move(px, py); if (q >= 1) { this.stop(); this.auto = null; break; } } } if (!this.lines.length) return; this.lines = this.lines.filter(l => l === this.cur || this.t - l.end < 13); this.draw(); }
    draw() {
      const g = this.g; g.clearRect(0, 0, this.w, this.h); const col = getComputedStyle(this.c).getPropertyValue('--glow') || '#dfe8e4';
      for (const l of this.lines) {
        const fade = l === this.cur || this.still ? 1 : clamp((13 - (this.t - l.end)) / 2.5, 0, 1), p = l.p; if (p.length < 2) { g.globalAlpha = fade; g.fillStyle = '#f4f8f6'; g.beginPath(); g.arc(p[0][0], p[0][1], 2.4, 0, TAU); g.fill(); continue; }
        const L = [], R = []; for (let i = 0; i < p.length; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, w = p[i][2] * Math.min(1, (i + 1) / 5, (p.length - i) / 5); L.push([p[i][0] + nx * w, p[i][1] + ny * w]); R.push([p[i][0] - nx * w, p[i][1] - ny * w]); }
        const run = (P, first) => { if (first) g.moveTo(P[0][0], P[0][1]); else g.lineTo(P[0][0], P[0][1]); for (let i = 1; i < P.length - 1; i++) g.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); g.lineTo(P[P.length - 1][0], P[P.length - 1][1]); };
        g.beginPath(); run(L, true); run(R.reverse()); g.closePath(); g.globalAlpha = fade; const m = g.createLinearGradient(p[0][0], p[0][1] - 40, p[p.length - 1][0] + 1, p[p.length - 1][1] + 40); m.addColorStop(0, '#ffffff'); m.addColorStop(.45, col); m.addColorStop(.7, '#ffffff'); m.addColorStop(1, col); g.fillStyle = m; g.fill();
      } g.globalAlpha = 1;
    }
  }
  window.Chain = Chain; window.Ink = Ink;
})();
