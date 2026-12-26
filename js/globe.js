/* globe.js: a polished stone globe with silver continents. The sphere is a small WebGL2 shader; the flags, the flight lines and the plane sit on a 2D canvas above it. */
(() => {
  const MAP = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAACAAQAAAADMzoqnAAAECklEQVR42u3VsW4jRRzH8d94gzfF4Q0VQaC4vBLTRTp0mze4ggfAPAE5XQEFsGNAVIjwBrmW7h7gJE+giKjyABTZE4g06LKJETdRJvtD65kdz6yduKABiW+TVfzRf2bXYxtcE/59YJCz6YdbgQF6ACSRrwYKYImmh5PbwOewlV3wlQNbAN6SEExjUOO+BU0aCSnxReHABUlK4YFQeJeUT3da8IIkZ6NGoSnFY5KsMoVzMKfECUnqxgPYRArarmUCndHwzIEaQEpg5xVdBXROl8mpAQx5dUgPiHoYAAkg5w3JABR06byGAVgcRGAz5bznj6phBQNRFwyqgdxebH6gshJAesWoFhgYpApAFoG8BIZ/fEhSox5jDjQXmV0Ar5XJfAIrALi3URVs09gHIL4XJCkLC5LH9JWiArABFCSrQjdgkBzRJ0WJeUOSNyQAfJJwUSWUBRlJQ8oGHATACGlBynnzy2kEYLNjrxouigD8BZcgOeVPqh12RtufaCN5wCPVDpvQ9lsIrqndsJtDcWqBCpf4hWN7OdWHBw58FwIaNOU/n1TpMW2DFaD48cmr4185T8NHkpUFX749pQPVdgRKC/DGoQPVeAEKv+WHvY8OOWNTPRp5kHuwSf8wzXtVBKR7YwEH9H3lQUaypUfSATOALyVNu5vZJW31Bnx98nkLfDUWJaz6ixvm+RIQRdl3kmRxxiaDoGnZW4CpPfkaQadlcPim1xOSvETQo7Lv75enVAXJ3xGUlony4KQBBWUM1NiDc6qhyS8RgQs18OCMMtPDaAUIyg0PZkRWDqs+wnKJBTDI1Js6BolegOsKmUxNDBAAKqQyMQmidhegBlLZ+wwKYdv5M/8x1khkb1cgKqP2H+MKyV5vS+whrE8DQDgAlUAoRBX056EElJCjJVACeJBZgNfVp+iCCm4RBWCgKsRxASSA9KgDhDtCiTuMyfHsKXzhC6wNAIjjWb8LKAOA2ctk3FmCOlgKFy8f1N0JJtgsxinYnVAHt4t3gPzZXSCTyCWCQmBT91QE3B5yarSN40dNHYPka4TlDhTUI8zLvl0JSL3vZn6DsCFZOeB2yROEpR68sECQQA++xIGCR2X7DwlEoLRgUrZrqlUg50S1uy43YqDcN6UFBVkhAjWiCV2Q0jgQPdplMKxvBXodcOfAwJYvgdL+1etA1YJJfBcZlQV7sO1i2gHoNiyxtQ5sBsCgWyoxCHiFFd2L5nUTCqMAqGUgsQ9f5kCcCiZgRYkMgMTd5WsB1rTzj0Em14BE4r+QxN1lCEsVur2PoF5Wbg8RJXR4djgvBgauhLywoEZQrt1KKRdVS4CdlJ8qafyP+9KIj/nE/d7kKwH9jgS72e9DV+kvfTWgct4ZyP8Byb8BPG7MaaIIkAQAAAAASUVORK5CYII=';
  const R = Math.PI / 180, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const vec = (la, lo) => { const c = Math.cos(la * R); return [c * Math.sin(lo * R), Math.sin(la * R), c * Math.cos(lo * R)]; }, back = v => [Math.asin(clamp(v[1], -1, 1)) / R, Math.atan2(v[0], v[2]) / R];
  /* the order the plane visits the countries already seen: down and up Africa, over the Gulf to India, back through Europe */
  const TOUR = ['cd', 'ao', 'tz', 'ke', 'ug', 'et', 'ae', 'qa', 'in', 'tr', 'gr', 'ch', 'fr', 'dk', 'no'];

  /* the map is tiny, so it is enlarged with a soft blur and cut at the halfway line: smooth coasts at any size */
  const load = () => new Promise(ok => { const i = new Image(); i.onload = () => {
    const w = i.width, h = i.height, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, w, h).data, src = new Float32Array(w * h); for (let n = 0; n < w * h; n++) src[n] = d[n * 4 + 3] < 128 ? 0 : d[n * 4] / 255;
    const s = 4, W = w * s, H = h * s, mid = new Float32Array(W * h), out = new Uint8Array(W * H), kern = f => { const k = []; let t = 0; for (let o = -2; o <= 2; o++) { const v = Math.exp(-((o - f) ** 2) / (2 * .66 ** 2)); k.push(v); t += v; } return k.map(v => v / t); };
    for (let x = 0; x < W; x++) { const u = (x + .5) / s - .5, b = Math.round(u), k = kern(u - b); for (let y = 0; y < h; y++) { let v = 0; for (let o = -2; o <= 2; o++) v += k[o + 2] * src[y * w + (b + o + w) % w]; mid[y * W + x] = v; } }
    for (let y = 0; y < H; y++) { const u = (y + .5) / s - .5, b = Math.round(u), k = kern(u - b); for (let x = 0; x < W; x++) { let v = 0; for (let o = -2; o <= 2; o++) v += k[o + 2] * mid[clamp(b + o, 0, h - 1) * W + x]; out[y * W + x] = v * 255; } }
    ok({ W, H, out }); }; i.src = MAP; });

  const VS = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
  const FS = `#version 300 es
precision highp float;uniform sampler2D m;uniform vec2 rot;uniform float S,rad,T;uniform vec3 A[4];out vec4 o;const float PI=3.14159265;
vec3 world(vec3 n){float ca=cos(rot.x),sa=sin(rot.x),cb=cos(rot.y),sb=sin(rot.y),y=n.y*cb+n.z*sb,Z=-n.y*sb+n.z*cb;return vec3(n.x*ca+Z*sa,y,-n.x*sa+Z*ca);}
float land(vec3 w){return textureLod(m,vec2(atan(w.x,w.z)/(2.*PI)+.5,.5-asin(clamp(w.y,-1.,1.))/PI),0.).r;}
float h1(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
float lam(float x,float w){float i=floor(x),f=x-i,e=max(w*1.5,.04);return mix(mix(h1(i-1.)+.32,h1(i)+.32*f,smoothstep(0.,e,f)),.62,smoothstep(.35,1.1,w));}
/* the sea is the same banded stone as the rest of the site */
float rings(vec3 w){vec3 q=w+.10*sin(w.yzx*3.7+1.3)+.05*sin(w.zxy*8.1+4.);float s=0.;
 for(int i=0;i<9;i++){float k=float(i);vec3 c=normalize(vec3(sin(k*2.4+.6)*cos(k*1.31),sin(k*1.9+.9)*.9,cos(k*2.4+.6)*cos(k*.77)));s+=exp(-7.*(length(q-c)-.16*h1(k+9.)));}return -log(s)/7.;}
void main(){vec2 p=(gl_FragCoord.xy/S*2.-1.)/rad;float d=length(p),e=fwidth(d);vec3 L=normalize(vec3(-.5,.62,.6));
 if(d>1.){float g=exp(-(d-1.)*30.)*.42*smoothstep(-1.1,.9,dot(normalize(p),normalize(L.xy)))*(1.-smoothstep(1.06,1.108,d));o=vec4(A[3]*g,g*.6);return;}
 vec3 n=vec3(p,sqrt(max(0.,1.-d*d))),w=world(n);float l=land(w),f=clamp(fwidth(l)*.8,.006,.25),on=smoothstep(.5-f,.5+f,l);
 float df=max(dot(n,L),0.),rim=pow(1.-n.z,3.);
 float x=rings(w)*8.5-T*.05,q=fwidth(x),t=.55*lam(x,q)+.3*lam(x*2.63+40.,q*2.63)+.15*lam(x*6.3+90.,q*6.3);
 vec3 sea=mix(A[0],A[1],smoothstep(.08,.5,t));sea=mix(sea,A[2],smoothstep(.45,.85,t));sea=mix(sea,A[3],smoothstep(.88,1.15,t)*.6);
 /* fine engraved meridians */
 vec2 ll=vec2(atan(w.x,w.z),asin(clamp(w.y,-1.,1.)))*180./PI/15.;vec2 fw=max(fwidth(ll),1e-4);fw.x=min(fw.x,.2);vec2 gr=1.-smoothstep(vec2(0),fw*1.25,abs(fract(ll-.5)-.5));sea+=A[3]*max(gr.x*step(abs(ll.y),5.),gr.y)*.13;
 float ls=land(world(normalize(n+vec3(-.016,.021,0.)))),sh=smoothstep(.42,.6,ls)*(1.-on);sea*=1.-.6*sh;
 sea*=.20+1.42*df;
 /* silver land, bevelled along every coast */
 float up=land(world(normalize(n+vec3(-.0042,.0056,0.)))),dn=land(world(normalize(n+vec3(.0042,-.0056,0.)))),bev=clamp((dn-up)*2.1,-1.,1.);
 float env=.5+.5*sin(n.y*4.6+n.x*2.3+w.y*1.7+1.);vec3 ag=mix(vec3(.33,.355,.36),vec3(.77,.80,.795),env)*mix(.965,1.02,h1(floor(w.y*420.)));ag=mix(ag,ag*(A[2]*.6+.6),.36);
 ag*=.22+.92*df;ag+=max(bev,0.)*(.12+.55*df);ag*=1.+min(bev,0.)*.5;
 vec3 c=mix(sea,ag,on);vec3 H=normalize(L+vec3(0,0,1));float sp=max(dot(n,H),0.);c+=(pow(sp,160.)*.5+pow(sp,22.)*.11)*mix(1.,.34,on);
 c+=A[3]*rim*(.10+.75*df);c*=mix(.72,1.,smoothstep(0.,.35,n.z));
 float a=1.-smoothstep(1.-e*1.5,1.,d);o=vec4(clamp(c,0.,1.)*a,a);}`;
  const PLANE = new Path2D('M23 0C22-1.800 18-2.500 14-2.500H6.200L-6.200-20h-3.600l6 17.500-10.700.3L-19-8h-2.500l2.100 8-2.100 8h2.500l4.500-5.800 10.700.3-6 17.500h3.600L6.200 2.500H14C18 2.500 22 1.800 23 0zM.400-9.700h5.200v2.300H.400zM.400 7.400h5.200v2.300H.400z');
  const tones = n => window.Stone.tones[n].flatMap(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));

  class Globe {
    constructor(box, places, route, name, still) {
      this.pal = tones(window.Stone.now); this.goal = this.pal; Object.assign(this, { box, places, route, name, still, mode: 'been', lon: 26, lat: 15, vx: 0, rest: 0, t: 0, sel: null, lab: null, trail: [], next: 1, wait: .5 });
      this.v = {}; this.fl = {}; for (const k in places) { this.v[k] = vec(places[k][2], places[k][3]); this.fl[k] = { x: 0, y: 0, hop: 0 }; const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = 180; c.height = 120; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 180, 120); const s = x.createLinearGradient(0, 0, 120, 120); s.addColorStop(0, 'rgba(255,255,255,.34)'); s.addColorStop(.45, 'rgba(255,255,255,.03)'); s.addColorStop(1, 'rgba(0,0,0,.2)'); x.fillStyle = s; x.fillRect(0, 0, 180, 120); this.fl[k].img = c; if (still) this.draw(); }; i.src = window.FLAGS[k]; }
      this.c = box.appendChild(document.createElement('canvas')); this.o = box.appendChild(document.createElement('canvas')); this.g = this.o.getContext('2d'); this.at = this.v.cd; this.atK = 'cd'; this.pos = this.v.cd;
      const gl = this.gl = this.c.getContext('webgl2', { premultipliedAlpha: true, antialias: false }); load().then(m => gl ? this.sphere(m) : this.dots(m));
      new ResizeObserver(() => this.size()).observe(box); this.size(); this.bind();
    }
    sphere(m) {
      const gl = this.gl, sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return this.dots(m); gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, m.W, m.H, 0, gl.RED, gl.UNSIGNED_BYTE, m.out); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      this.uRot = gl.getUniformLocation(p, 'rot'); this.uS = gl.getUniformLocation(p, 'S'); this.uA = gl.getUniformLocation(p, 'A'); this.uT = gl.getUniformLocation(p, 'T'); gl.uniform1f(gl.getUniformLocation(p, 'rad'), .9); this.ready = true; this.c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ready = false; this.dots(m); }); this.draw();
    }
    /* follow the page when the stone changes */
    tone(n) { this.goal = tones(n); if (this.still) { this.pal = this.goal; this.draw(); } }
    css(i, a = 1) { return `rgba(${[0, 1, 2].map(k => Math.round(this.pal[i * 3 + k] * 255)).join()},${a})`; }
    /* no WebGL2: land as small round dots, same colours */
    dots(m) { this.pts = []; for (let la = -56; la < 82; la += 2.8) { const n = Math.round(360 * Math.cos(la * R) / 2.8); for (let i = 0; i < n; i++) { const lo = -180 + (i + .5) / n * 360; if (m.out[Math.floor((90 - la) / 180 * m.H) * m.W + Math.floor((lo + 180) / 360 * m.W)] > 127) this.pts.push(vec(la, lo)); } } this.draw(); }
    size() { const w = this.box.clientWidth, d = Math.min(devicePixelRatio || 1, 2); if (!w || w === this.w) return; this.w = w; for (const c of [this.c, this.o]) c.width = c.height = Math.round(w * d); this.g.setTransform(d, 0, 0, d, 0, 0); this.draw(); }
    bind() {
      const c = this.o; let last = null, moved = 0; this.held = () => !!last;
      c.addEventListener('pointerdown', e => { last = [e.clientX, e.clientY]; moved = 0; c.setPointerCapture(e.pointerId); });
      c.addEventListener('pointermove', e => { if (!last) return; const dx = e.clientX - last[0], dy = e.clientY - last[1], k = 115 / this.w; moved += Math.abs(dx) + Math.abs(dy); last = [e.clientX, e.clientY]; if (moved < 5) return; this.lon -= dx * k; if (e.pointerType === 'mouse') this.lat = clamp(this.lat + dy * k, -50, 60); this.vx = -dx * k; this.rest = 4; if (this.still) this.draw(); });
      c.addEventListener('pointerup', e => { if (last && moved < 6) this.hit(e); last = null; }); c.addEventListener('pointercancel', () => last = null);
    }
    hit(e) { const b = this.o.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let best = 30, k0; for (const k of this.shown()) { const f = this.fl[k]; if (!f.on) continue; const d = Math.min(Math.hypot(f.cx - x, f.cy - y), Math.hypot(f.ax - x, f.ay - y)); if (d < best) { best = d; k0 = k; } } if (k0) this.pick(k0); }
    shown() { return this.mode === 'route' ? this.route : TOUR; }
    near(lo) { while (lo - this.lon > 180) lo -= 360; while (lo - this.lon < -180) lo += 360; return lo; }
    fly(k, slow) { const A = this.pos, B = this.v[k], om = Math.acos(clamp(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1)); this.leg = { A, B, k, om, t: 0, d: clamp(.95 + om * 1.7, 1.35, 3.4) * (slow || 1) }; }
    /* someone chose a country: the plane turns towards it, waits a little, then carries on from there */
    pick(k) {
      this.sel = k; this.rest = 0; this.onpick && this.onpick(k); const i = this.shown().indexOf(k); this.next = (i + 1) % this.shown().length;
      if (this.still) { this.lon = this.near(this.places[k][3]); this.lat = clamp(this.places[k][2] * .7, -36, 42); this.pos = this.v[k]; this.lab = { k, t: 9 }; this.draw(); this.onland && this.onland(k); return; }
      if (this.leg && this.leg.t > 0) this.trail.push({ ...this.leg, B: this.pos, om: this.leg.om * this.ease(this.leg.t), age: 0 }); this.leg = null; if (this.pos !== this.v[k]) this.fly(k, .8); else this.land(k);
    }
    land(k) { this.pos = this.v[k]; this.atK = k; this.lab = { k, t: 0 }; this.fl[k].hop = 1; this.fl[k].ring = 1; this.onland && this.onland(k); this.wait = this.sel === k ? (this.stay && this.stay(k) ? 6 : 3.2) : .22; }
    set(mode) { this.mode = mode; this.sel = null; this.lab = null; this.trail = []; this.leg = null; const k = this.shown()[0]; this.pos = this.v[k]; this.atK = k; this.next = 1; this.wait = .5; this.rest = 0; if (this.still) { this.lon = mode === 'route' ? 60 : 26; this.lat = 15; this.draw(); } }
    cam() { const a = this.lon * R, b = this.lat * R; this.ca = Math.cos(a); this.sa = Math.sin(a); this.cb = Math.cos(b); this.sb = Math.sin(b); this.r = this.w * .45; }
    pr([x, y, z], k = 1) { const X = x * this.ca - z * this.sa, Z = x * this.sa + z * this.ca, Y = y * this.cb - Z * this.sb, D = y * this.sb + Z * this.cb, m = this.w / 2; return [m + X * this.r * k, m - Y * this.r * k, D]; }
    on(l, t) { const so = Math.sin(l.om) || 1, a = Math.sin((1 - t) * l.om) / so, b = Math.sin(t * l.om) / so; return l.om < 1e-4 ? l.B : [l.A[0] * a + l.B[0] * b, l.A[1] * a + l.B[1] * b, l.A[2] * a + l.B[2] * b]; }
    lift(l, t) { return 1 + Math.sin(t * Math.PI) * Math.min(.13, .03 + l.om * .09); }
    ease(t) { return t * t * (3 - 2 * t); }
    tick(dt) {
      this.t += dt; this.pal = this.pal.map((v, i) => v + (this.goal[i] - v) * (1 - Math.pow(.04, dt))); if (this.lab) this.lab.t += dt; const list = this.shown();
      if (this.leg) {
        const l = this.leg; l.t = Math.min(1, l.t + dt / l.d); this.pos = this.on(l, this.ease(l.t));
        if (l.t >= 1) { this.trail.push({ ...l, age: 0 }); this.leg = null; this.land(l.k); }
      } else if ((this.wait -= dt) < 0) {
        if (this.sel) { this.sel = null; this.onpick && this.onpick(null); }
        if (this.mode === 'route' && this.next === 1) this.trail.forEach(l => l.age = Math.max(l.age, 40)); this.fly(list[this.next]); this.next = (this.next + 1) % list.length;
      }
      for (const l of this.trail) l.age += dt; this.trail = this.trail.filter(l => this.fade(l) > 0);
      /* the globe turns to keep the plane in view, unless someone is holding it */
      if (!this.held()) { if (this.rest > 0) { this.rest -= dt; this.lon += this.vx * dt * 60; this.vx *= Math.pow(.05, dt); } else { const [la, lo] = back(this.pos), k = 1 - Math.pow(this.sel ? .06 : .3, dt), route = this.mode === 'route'; let to = this.near(lo); if (!route && !this.sel) to = mix(this.near(28), to, .62); this.lon += (to - this.lon) * k; this.lat += (clamp(la * (this.sel ? .7 : .42) + (route ? 2 : 5), -32, 42) - this.lat) * k; } }
      this.draw();
    }
    fade(l) { return this.mode === 'route' ? clamp((42 - l.age) / 2, 0, 1) : clamp((11 - l.age) / 5, 0, 1); }
    /* a fine vapour trail: bright at the plane, thinning out behind it, with a faint shadow on the globe */
    line(l, k, alpha) {
      const g = this.g, N = Math.max(14, Math.round(l.om * 46)), z = this.w < 420 ? .8 : 1, pts = []; for (let i = 0; i <= N; i++) { const t = Math.min(i / N, k), v = this.on(l, t); pts.push([this.pr(v, this.lift(l, t)), this.pr(v), t]); if (t >= k) break; }
      g.lineCap = 'round'; const pass = (n, w, c, a) => { g.lineWidth = w * z; g.strokeStyle = c; for (let i = 1; i < pts.length; i++) { const A = pts[i - 1][n], B = pts[i][n]; if (A[2] < -.03 || B[2] < -.03) continue; g.globalAlpha = alpha * a * (.12 + .88 * Math.pow(pts[i][2] / (k || 1), 1.4)); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); } };
      pass(1, 2.4, '#000', .28); g.lineCap = 'butt'; pass(0, 6, this.css(3), .16); pass(0, 1.7, '#fff', .95); g.globalAlpha = 1;
    }
    /* flags stand on short poles; where countries sit close together they push each other apart */
    flags(dt) {
      const W = clamp(this.w * .046, 23, 40), H = W * .667, ks = this.shown(), up = [];
      for (const k of Object.keys(this.fl)) this.fl[k].on = false;
      for (const k of ks) { const f = this.fl[k], p = this.pr(this.v[k]); f.ax = p[0]; f.ay = p[1]; f.D = p[2]; f.z = clamp((p[2] - .03) / .16, 0, 1); if (f.z <= 0) { f.x = f.y = 0; continue; } f.on = true; if (!f.x && !f.y) { f.x = W * .5; f.y = -H * 1.25; } f.x += (W * .5 - f.x) * .1; f.y += (-H * 1.25 - f.y) * .1; up.push(f); f.k = k; }
      for (let n = 0; n < 4; n++) for (let i = 0; i < up.length; i++) for (let j = i + 1; j < up.length; j++) { const a = up[i], b = up[j], dx = b.ax + b.x - a.ax - a.x, dy = b.ay + b.y - a.ay - a.y, ox = W + 5 - Math.abs(dx), oy = H + 5 - Math.abs(dy); if (ox <= 0 || oy <= 0) continue; if (ox < oy) { const s = (dx < 0 ? -1 : 1) * ox * .5; a.x -= s; b.x += s; } else { const s = (dy < 0 ? -1 : 1) * oy * .5; a.y -= s; b.y += s; } }
      const g = this.g; up.sort((a, b) => a.D - b.D); g.lineJoin = 'round'; g.lineCap = 'round';
      for (const f of up) { const lx = f.ax + f.x - W / 2, ly = f.ay + f.y + H / 2; f.cx = f.ax + f.x; f.cy = f.ay + f.y; g.globalAlpha = f.z; g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 3; g.beginPath(); g.moveTo(f.ax, f.ay); g.lineTo(lx, ly); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(f.ax, f.ay); g.lineTo(lx, ly); g.lineTo(lx, ly - H); g.stroke(); g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(f.ax, f.ay, 3.8, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(f.ax, f.ay, 2.2, 0, TAU); g.fill();
        if (f.ring > 0) { f.ring -= .016; g.globalAlpha = f.z * f.ring * .9; g.strokeStyle = this.css(3); g.lineWidth = 1.4; g.beginPath(); g.arc(f.ax, f.ay, 4 + (1 - f.ring) * 26, 0, TAU); g.stroke(); } }
      for (const f of up) {
        f.hop = Math.max(0, f.hop - .022); f.big = (f.big || 1) + ((this.sel === f.k ? 1.42 : 1) - (f.big || 1)) * .1; const s = f.big * (1 + .2 * Math.sin(f.hop * Math.PI)) * f.z; g.globalAlpha = Math.min(1, f.z * 1.4); g.save(); g.translate(f.cx - W / 2, f.cy + H / 2); g.scale(s, s);
        g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 12; g.shadowOffsetY = 5; g.fillStyle = '#fff'; g.fillRect(-1, -H - 1, W + 2, H + 2); g.restore(); if (f.img) g.drawImage(f.img, 0, -H, W, H); g.restore();
      }
      g.globalAlpha = 1;
    }
    plane() {
      const l = this.leg, g = this.g, t = l ? this.ease(l.t) : 0, p = this.pr(this.pos, l ? this.lift(l, t) : 1); if (p[2] < -.02) return;
      if (l) { const a = this.pr(this.on(l, Math.max(0, t - .02)), this.lift(l, Math.max(0, t - .02))), b = this.pr(this.on(l, Math.min(1, t + .02)), this.lift(l, Math.min(1, t + .02))); const h = Math.atan2(b[1] - a[1], b[0] - a[0]); let d = h - (this.head ?? h); while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; this.head = (this.head ?? h) + d * .14; }
      const up = Math.sin(t * Math.PI), s = (this.w < 420 ? .8 : 1.08) * (1 + .3 * up), a = clamp((p[2] + .02) / .12, 0, 1); g.save(); g.globalAlpha = a; g.translate(p[0], p[1]); g.save(); g.translate(4 + 9 * up, 7 + 15 * up); g.rotate(this.head || 0); g.scale(s * .95, s * .95); g.globalAlpha = a * (.5 - .2 * up); g.fillStyle = '#000'; g.fill(PLANE); g.restore(); g.rotate(this.head || 0); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 1.8; g.strokeStyle = this.css(0, .75); g.stroke(PLANE); g.fillStyle = '#fff'; g.fill(PLANE); g.restore();
    }
    label() {
      const l = this.lab; if (!l) return; const big = this.sel === l.k, f = this.fl[l.k], life = big ? 99 : 1.9; if (!f.on || l.t > life) return; const g = this.g, w = this.w, n = this.name(l.k), size = (big ? 34 : 26) * (w < 420 ? .8 : 1), q = clamp(l.t / .5, 0, 1), e = 1 - (1 - q) ** 3, out = big ? 1 : clamp((life - l.t) / .4, 0, 1);
      g.save(); g.font = `400 ${size}px Italiana,Didot,serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const tw = g.measureText(n).width, pad = size * .6, bw = tw + pad * 2, bh = size * 1.6, x = clamp(f.cx, bw / 2 + 2, w - bw / 2 - 2), y = Math.max(bh / 2 + 2, f.cy - (big ? 54 : 42) * (w < 420 ? .84 : 1) + (1 - e) * 12); g.translate(x, y); g.globalAlpha = e * out; g.fillStyle = this.css(0, .86); g.fillRect(-bw / 2, -bh / 2, bw, bh); g.strokeStyle = this.css(3, .45); g.lineWidth = 1; g.strokeRect(-bw / 2 + .5, -bh / 2 + .5, bw - 1, bh - 1); g.fillStyle = '#fff'; g.fillText(n, 0, size * .06); g.restore();
    }
    draw() {
      if (!this.w) return; this.cam(); const { g, gl, w, r } = this, m = w / 2;
      if (this.ready) { gl.viewport(0, 0, this.c.width, this.c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(this.uRot, this.lon * R, this.lat * R); gl.uniform1f(this.uS, this.c.width); gl.uniform1f(this.uT, this.t); gl.uniform3fv(this.uA, this.pal); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      g.clearRect(0, 0, w, w); if (this.pts && !this.ready) { const s = g.createRadialGradient(m - r * .4, m - r * .5, r * .1, m, m, r); s.addColorStop(0, this.css(2)); s.addColorStop(1, this.css(0)); g.fillStyle = s; g.beginPath(); g.arc(m, m, r, 0, TAU); g.fill(); g.fillStyle = '#dfe5e3'; for (const v of this.pts) { const p = this.pr(v); if (p[2] < .05) continue; g.beginPath(); g.arc(p[0], p[1], r * .021 * (.5 + .5 * p[2]), 0, TAU); g.fill(); } }
      if (this.still && this.mode === 'route') for (let i = 1; i < this.route.length; i++) { const A = this.v[this.route[i - 1]], B = this.v[this.route[i]]; this.line({ A, B, om: Math.acos(clamp(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1)) }, 1, 1); }
      for (const l of this.trail) this.line(l, 1, this.fade(l)); if (this.leg) this.line(this.leg, this.ease(this.leg.t), 1); this.flags(); this.plane(); this.label();
    }
  }
  window.Globe = Globe;
})();
