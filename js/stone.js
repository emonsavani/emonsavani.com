/* stone.js: polished, banded stone drawn live by the graphics card.
   Used for the opening, the big headline, the wallpaper maker, the contact section, the small stone buttons and the 404 page. */
(() => {
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  /* each stone: four tones, darkest to brightest. The matching page colours live at the top of style.css */
  const TONES = {
    malachite: ['#010d09', '#053a2b', '#15785b', '#b4e6cd'],
    lapis: ['#02040f', '#0b1e63', '#2c54c6', '#cbd7fa'],
    garnet: ['#100206', '#4e0a1b', '#a4213a', '#f3bdb9'],
    onyx: ['#040505', '#1a1c1e', '#565b5e', '#e9e9e4']
  };
  const NAMES = Object.keys(TONES), flat = n => new Float32Array(TONES[n].flatMap(rgb));

  const VS = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
  const FS = `#version 300 es
precision highp float;
uniform vec2 R,P,at;uniform float U,T,seed,bloom,swap,freq;uniform vec3 A[4],B[4],C[8];uniform int mode;uniform sampler2D M,N;uniform vec4 reel;uniform float roll;out vec4 o;
float h1(float n){return fract(sin(n*127.1+seed)*43758.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
/* one layer of growth lines: each starts crisp and fades towards the next */
float lam(float x,float w){float i=floor(x),f=x-i,e=max(w*1.5,.035);return mix(mix(h1(i-1.)+.32,h1(i)+.32*f,smoothstep(0.,e,f)),.62,smoothstep(.35,1.1,w));}
/* the lettering at a point. In mode 3 the last digit sits on a reel: seven digits, turning past a window that melts into the stone */
vec2 ink(vec2 uv){vec2 k=texture(M,uv).rg;
  if(mode==3){vec2 r=(uv-reel.xy)/reel.zw;if(r.x>0.&&r.x<1.&&r.y>0.&&r.y<1.){float y=r.y+roll,i=floor(y);if(i>=0.&&i<7.)k=max(k,texture(N,(vec2(mod(i,4.),floor(i/4.))+vec2(r.x,y-i))/vec2(4,2)).rg*smoothstep(.0,.15,r.y)*(1.-smoothstep(.85,1.,r.y)));}}
  return k;}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*R)/U*2.;
  /* rings grow around eight slowly drifting centres; the last one follows the pointer */
  vec2 q=p+.30*(vec2(n2(p*1.5+seed),n2(p*1.5+seed+31.))-.5)+.05*(vec2(n2(p*5.2+T*.04),n2(p*5.2+9.-T*.03))-.5);
  float s=0.;vec2 g=vec2(0);
  for(int i=0;i<8;i++){vec2 d=q-C[i].xy;float l=length(d),e=exp(-6.5*(l-C[i].z));s+=e;g+=e*d/(l+1e-3);}
  float h=-log(s)/6.5;g/=s;float gl=length(g);vec2 n=g/(gl+1e-3);
  float x=h*freq-T*.055,w=fwidth(x);
  float t=.5*lam(x,w)+.31*lam(x*2.63+40.,w*2.63)+.19*lam(x*6.9+90.,w*6.9);
  t*=mix(.55,1.16,n2(p*.95+seed+4.));
  /* colour, with room for a second stone spreading over the first */
  float far=length(p-at)+.32*h,m=swap<=0.?0.:smoothstep(-.02,.02,swap*(length(R)/U*1.25+1.)-far);vec3 c0=mix(A[0],B[0],m),c1=mix(A[1],B[1],m),c2=mix(A[2],B[2],m),c3=mix(A[3],B[3],m);
  vec3 c=mix(c0,c1,smoothstep(.1,.5,t));c=mix(c,c2,smoothstep(.46,.82,t));c=mix(c,c3,smoothstep(.86,1.18,t)*.72);
  /* silky fibres run across the rings and turn bright where they face the light */
  vec2 L=P-p;float lit=.5+.5*dot(n,L/(length(L)+.25)),fall=exp(-.42*dot(L,L));
  float fib=n2(vec2(dot(p,vec2(-n.y,n.x))*70.,h*7.));c*=mix(.93,1.08,fib);
  c*=mix(.42,1.62,lit*lit*mix(.35,1.,fall))*mix(1.12,.92,gl);
  /* the polish: one long soft window, sliding with the pointer */
  float r=dot(p-P*.55,vec2(.82,.57));c+=(c3*.5+.5)*(.055*exp(-r*r*7.)+.03*exp(-pow(r-.55,2.)*60.))*(.4+t*.8);
  float cover=1.;
  if(mode>0){
    vec2 uv=vec2(gl_FragCoord.x/R.x,1.-gl_FragCoord.y/R.y),e=1.5/R;vec2 k=ink(uv);
    vec2 b=vec2(ink(uv+vec2(e.x,0)).g-ink(uv-vec2(e.x,0)).g,ink(uv-vec2(0,e.y)).g-ink(uv+vec2(0,e.y)).g)*U*.012;
    float edge=dot(b,normalize(vec2(.6,-.8)));
    if(mode==1){cover=k.r;c=mix(c,c1,.22)*1.02+c3*max(edge,0.)*.10-c*max(-edge,0.)*.22;}
    else{ /* the name, set into the stone in polished silver */
      float sh=smoothstep(0.,.9,ink(uv+vec2(-.0035*U/R.x,-.0045*U/R.y)).g);c*=1.-.5*sh*(1.-k.r);
      float env=.5+.5*sin(p.y*6.4+p.x*1.6+b.y*.5-b.x*.35+P.x*2.2+P.y*1.4),fine=n2(vec2(p.x*3.,p.y*260.));
      vec3 metal=mix(vec3(.66,.685,.69),vec3(.985,.99,.98),smoothstep(.08,.92,env))*mix(.965,1.02,fine);metal=mix(metal,metal*(c2*.5+.66),.22);metal+=max(edge,0.)*.10-max(-edge,0.)*.12;
      c=mix(c,metal,k.r);}
  }
  c*=1.-.34*smoothstep(.7,1.75,length(p*vec2(.82,1.)));
  /* the opening: rings light up one after another, from the first centre outwards */
  if(bloom<1.){float f=bloom*(length(R)/U*1.15+.9)-(h+.32+.35*length(p-C[0].xy)),on=smoothstep(0.,.05,f);if(mode==1)cover*=on;else c=mix(c0*.7,c,on)+c3*exp(-abs(f)*26.)*.55*(1.-bloom);}
  c+=(h2(gl_FragCoord.xy+fract(T)*61.)-.5)/200.;
  o=vec4(clamp(c,0.,1.)*cover,cover);
}`;

  const rand = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  class Stone {
    /* mode 0: a slab. 1: letters cut from stone, clear around them. 2: a slab with a silver name set in it. 3: the same, with a last digit that rolls */
    constructor(canvas, { mode = 0, seed = 7, stone = Stone.now, first = [0, .42, .16], freq = 7.5, sharp = 1.5, keep = false, zoom = 1 } = {}) {
      Object.assign(this, { c: canvas, mode, stone, freq, sharp, zoom, t: 0, scale: 1, slow: 0, px: .35, py: .5, tx: .35, ty: .5, bloom: 1, swap: 0, want: null, grow: 0, roll: 0 });
      const gl = this.gl = canvas.getContext('webgl2', { alpha: mode === 1, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: keep, powerPreference: 'high-performance' }); if (!gl) return;
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p)); this.gl = null; return; } gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      this.u = {}; for (const k of ['R', 'P', 'at', 'U', 'T', 'seed', 'bloom', 'swap', 'freq', 'A', 'B', 'C', 'mode', 'M', 'N', 'reel', 'roll']) this.u[k] = gl.getUniformLocation(p, k);
      gl.uniform1i(this.u.mode, mode); gl.uniform1i(this.u.N, 1); this.setSeed(seed, first); this.ok = true;
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ok = false; canvas.style.visibility = 'hidden'; });
    }
    setSeed(seed, first = [0, .42, .16]) {
      const r = rand(seed); this.seed = r() * 50; this.at = [first];
      for (let i = 1; i < 7; i++) { const a = i / 6 * 6.283 + r() * .9, d = .75 + r() * .95; this.at.push([Math.cos(a) * d * 1.35, Math.sin(a) * d, r() * .24 - .06]); }
      this.ph = this.at.map(() => r() * 6.28);
    }
    /* the lettering: crisp shape in red, a soft copy in green for the bevel */
    setMask(draw, w, h, soft, unit = 0) {
      if (!this.ok) return; const gl = this.gl, d = Math.min(this.sharpness(), 4096 / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * d); c.height = Math.round(h * d); const g = c.getContext('2d');
      g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'lighter'; g.save(); g.shadowColor = '#0f0'; g.shadowBlur = soft * d; g.shadowOffsetX = 20000; g.translate(-20000, 0); g.scale(d, d); g.fillStyle = '#0f0'; draw(g); g.restore(); g.save(); g.scale(d, d); g.fillStyle = '#f00'; draw(g); g.restore();
      const tx = this.tex = this.tex || []; if (!tx[unit]) tx[unit] = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tx[unit]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    }
    /* the reel: digits drawn in a sheet of four by two cells, shown through a window at x, y */
    setReel(draw, x, y, cw, ch, w, h, soft) { if (!this.ok) return; this.setMask(draw, cw * 4, ch * 2, soft, 1); this.gl.uniform4f(this.u.reel, x / w, y / h, cw / w, ch / h); }
    sharpness() { return Math.min(devicePixelRatio || 1, this.sharp); }
    aim(x, y) { const u = Math.max(this.w * .62, this.h); this.tx = (x - this.w / 2) / u * 2; this.ty = -(y - this.h / 2) / u * 2; this.near = 1; }
    /* change to another stone, spreading from x, y */
    to(stone, x, y) { if (stone === (this.want || this.stone)) return; if (this.want) this.stone = this.want; this.want = stone; this.swap = 0; const u = Math.max(this.w * .62, this.h); this.from = x == null ? [0, 0] : [(x - this.w / 2) / u * 2, -(y - this.h / 2) / u * 2]; }
    open() { this.bloom = 0; }
    draw(dt = 0, W, H) {
      if (!this.ok) return; const { gl, u, c } = this, w = this.w = W || c.clientWidth, h = this.h = H || c.clientHeight; if (!w || !h) return;
      const d = W ? 1 : this.sharpness() * this.scale, pw = Math.round(w * d), ph = Math.round(h * d); if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; }
      this.t += dt; const k = 1 - Math.pow(.05, dt); this.px += (this.tx - this.px) * k; this.py += (this.ty - this.py) * k; if (!this.near) { this.tx = .55 * Math.sin(this.t * .23 + .7); this.ty = .5 + .3 * Math.cos(this.t * .19); }
      if (this.bloom < 1) this.bloom = Math.min(1, this.bloom + dt / 2.1); if (this.want && (this.swap += dt / 1.5) >= 1) { this.stone = this.want; this.want = null; this.swap = 0; }
      /* on slower machines, draw fewer pixels rather than fewer frames */
      if (dt && !W) { this.slow = this.slow * .95 + (dt > .024 && dt < .05 ? 1 : 0) * .05; if (this.slow > .75 && this.scale > .5) { this.scale *= .8; this.slow = 0; } }
      gl.viewport(0, 0, pw, ph); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      const C = new Float32Array(24); this.at.forEach(([x, y, z], i) => { C[i * 3] = x + .07 * Math.sin(this.t * .11 + this.ph[i]); C[i * 3 + 1] = y + .06 * Math.cos(this.t * .09 + this.ph[i] * 1.7); C[i * 3 + 2] = z; }); C[21] = this.px; C[22] = this.py; C[23] = this.near ? .02 : -.3;
      const e = this.swap < .5 ? 4 * this.swap ** 3 : 1 - (-2 * this.swap + 2) ** 3 / 2, b = 1 - (1 - this.bloom) ** 2;
      gl.uniform2f(u.R, pw, ph); gl.uniform1f(u.U, Math.max(w * .62, h) * pw / w * this.zoom); gl.uniform1f(u.T, this.t + this.grow); gl.uniform1f(u.roll, this.roll); gl.uniform1f(u.seed, this.seed); gl.uniform1f(u.freq, this.freq); gl.uniform2f(u.P, this.px, this.py); gl.uniform1f(u.bloom, this.bloom >= 1 ? 1 : b); gl.uniform1f(u.swap, this.want ? Math.max(e, .0001) : 0); gl.uniform2f(u.at, ...(this.from || [0, 0]));
      gl.uniform3fv(u.A, flat(this.stone)); gl.uniform3fv(u.B, flat(this.want || this.stone)); gl.uniform3fv(u.C, C); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    free() { const x = this.gl && this.gl.getExtension('WEBGL_lose_context'); x && x.loseContext(); }
    /* a still picture of a stone, returned as an ordinary canvas */
    static still(w, h, { stone = Stone.now, seed = 7, zoom = 1, first, freq, light = [.2, .5], mask, mode = 0, soft = 6 } = {}) {
      const c = document.createElement('canvas'); c.width = w; c.height = h; const s = new Stone(c, { mode, stone, seed, zoom, first, freq, keep: true }); if (!s.ok) return null; s.near = 1; s.px = s.tx = light[0]; s.py = s.ty = light[1]; s.sharp = 9; if (mask) s.setMask(mask, w, h, soft); s.draw(0, w, h);
      const o = document.createElement('canvas'); o.width = w; o.height = h; o.getContext('2d').drawImage(c, 0, 0); s.free(); return o;
    }
  }
  Stone.now = 'malachite'; Stone.names = NAMES; Stone.tones = TONES; Stone.hash = hash;
  window.Stone = Stone;
})();
