/* main.js: puts the page together */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), S = window.SITE, root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const Stone = window.Stone, DISP = "'Viaoda Libre',Italiana,Didot,serif";
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { } } };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- one animation loop; things only run while they are on screen ---------- */
  const live = new Set(); let prev = 0;
  const frame = t => { const dt = Math.min(.05, (t - prev) / 1000 || .016); prev = t; for (const f of live) f(dt, t); requestAnimationFrame(frame); };
  const during = (el, fn, margin = '80px') => { const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? live.add(fn) : live.delete(fn)), { rootMargin: margin }); io.observe(el); };
  const once = (el, fn, margin = '0px 0px -12% 0px') => { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); fn(); } }), { rootMargin: margin }); io.observe(el); };

  /* ---------- language ---------- */
  const EN = {}; let lang = 'en'; const onLang = [];
  $$('[data-i]').forEach(e => EN[e.dataset.i] = e.innerHTML); $$('[data-p]').forEach(e => EN[e.dataset.p] = e.placeholder);
  const T = (en, fr) => lang === 'fr' ? fr : en, L = v => Array.isArray(v) ? v[lang === 'fr' ? 1 : 0] : v;
  const speak = l => {
    lang = l; root.lang = l; store.set('es-lang', l); const D = l === 'fr' ? window.FR : EN;
    $$('[data-i]').forEach(e => { if (D[e.dataset.i] != null) e.innerHTML = D[e.dataset.i]; }); $$('[data-p]').forEach(e => e.placeholder = D[e.dataset.p] ?? e.placeholder);
    $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l)); onLang.forEach(f => f()); $$('h2.rise').forEach(words);
  };
  /* headlines are split into words so each one can rise into place */
  const words = h => { h.innerHTML = h.textContent.trim().split(/\s+/).map((w, i) => `<span class="wd" style="--n:${i}"><i>${esc(w)}</i></span>`).join(' '); };
  $$('[data-lang]').forEach(b => b.onclick = () => speak(b.dataset.lang));

  const boot = () => {
    let globe;
    /* ---------- the stone: one choice colours the whole page ---------- */
    const slabs = new Set(), after = [];
    const setStone = (n, from, x, y) => {
      Stone.now = n; root.dataset.stone = n; slabs.forEach(s => { s.to(n, ...(s === from ? [x, y] : [])); if (calm) { s.stone = n; s.want = null; s.draw(); } }); globe && globe.tone(n);
      $$('#picker button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === n)); $('meta[name=theme-color]').content = Stone.tones[n][0]; after.forEach(f => f());
    }, nextStone = (from, x, y) => setStone(Stone.names[(Stone.names.indexOf(Stone.now) + 1) % Stone.names.length], from, x, y);
    /* start a slab: draw it while it is on screen, and let the pointer carry the light */
    const slab = (canvas, opt, area = canvas) => { const s = new Stone(canvas, opt); if (!s.ok) return s; slabs.add(s); if (calm) { s.draw(); new ResizeObserver(() => s.draw()).observe(canvas); } else during(canvas, dt => s.draw(dt), '40px'); area.addEventListener('pointermove', e => { const b = canvas.getBoundingClientRect(); s.aim(e.clientX - b.left, e.clientY - b.top); if (calm) { s.px = s.tx; s.py = s.ty; s.draw(); } }, { passive: true }); area.addEventListener('pointerleave', () => s.near = 0); return s; };

    const stage = $('.stage'), hero = slab($('#heroStone'), { seed: 21, first: innerWidth > 900 ? [0, .34, .2] : [0, .3, .16] }, $('.hold'));
    if (!calm && scrollY < 40 && !location.hash) hero.open(); root.classList.add('ready');
    const names = { malachite: ['Malachite', 'Malachite'], lapis: ['Lapis', 'Lapis'], garnet: ['Garnet', 'Grenat'], onyx: ['Onyx', 'Onyx'] }, tray0 = $('#picker div');
    for (const n of Stone.names) { const b = document.createElement('button'), c = Stone.still(102, 102, { stone: n, seed: 5, zoom: .9, freq: 5, light: [-.3, .5] }) || Object.assign(document.createElement('i'), { style: `background:${Stone.tones[n][2]}` }); b.type = 'button'; b.dataset.s = n; b.setAttribute('aria-pressed', n === Stone.now); b.append(c); b.onclick = e => { e.stopPropagation(); const h = stage.getBoundingClientRect(), r = b.getBoundingClientRect(); setStone(n, hero, r.left + r.width / 2 - h.left, r.top + r.height / 2 - h.top); }; tray0.append(b); }
    onLang.push(() => $$('#picker button').forEach(b => { b.title = L(names[b.dataset.s]); b.setAttribute('aria-label', L(names[b.dataset.s])); }));
    stage.addEventListener('click', e => { if (e.target.closest('.picker')) return; const b = stage.getBoundingClientRect(); nextStone(hero, e.clientX - b.left, e.clientY - b.top); });

    /* letters */
    $$('.name>span').forEach((w, wi) => { w.innerHTML = [...w.textContent].map((c, i) => `<i style="--n:${i + wi * 4}">${c}</i>`).join(''); });
    const D = k => (lang === 'fr' ? window.FR : EN)[k];

    /* ---------- about ---------- */
    /* the headline is cut from the same stone: the real text stays underneath for screen readers and as a fallback */
    const two = $('#two'); let inlay;
    const engrave = () => {
      if (!inlay || !inlay.ok) return; const w = two.clientWidth, h = two.clientHeight, st = getComputedStyle(two), size = parseFloat(st.fontSize), font = `400 ${size}px ${DISP}`, box = two.getBoundingClientRect(), parts = $$('span', two).map(e => { const b = e.getBoundingClientRect(); return [e.textContent, b.left - box.left, b.top - box.top, b.height]; });
      inlay.setMask(g => { g.font = font; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const m = g.measureText('Shaped'), up = m.fontBoundingBoxAscent, dn = m.fontBoundingBoxDescent; for (const [t, x, y, H] of parts) g.fillText(t, x, y + (H - up - dn) / 2 + up); }, w, h, Math.max(5, size * .045)); if (calm) inlay.draw();
    };
    once(two, () => { inlay = slab($('#twoStone'), { mode: 1, seed: 40, first: [-.7, .3, .1], freq: 13, sharp: 2 }, two); if (!inlay.ok) return; if (!calm) inlay.open(); engrave(); two.classList.add('inlaid'); new ResizeObserver(engrave).observe(two); }, '0px 0px -8% 0px'); onLang.push(engrave);
    const say = $('.say'); let bits = [];
    const split = () => {  const t = say.textContent; say.innerHTML = t.split(' ').map(w => `<span>${esc(w)}</span>`).join(' '); bits = $$('span', say); };
    onLang.push(split);
    if (!calm) during(say, () => { const b = say.getBoundingClientRect(), p = clamp((innerHeight * .82 - b.top) / (b.height + innerHeight * .22), 0, 1) * bits.length; bits.forEach((w, i) => w.classList.toggle('lit', i < p)); }, '200px'); else say.classList.add('all');

    /* figures count up once, when they first come into view */
    const fig0 = (b, v) => b.textContent = new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB').format(v).replace(/\s/g, '\u202f') + (b.dataset.x || '');
    $$('.sums b').forEach((b, i) => { b.v = calm ? +b.dataset.n : 0; onLang.push(() => fig0(b, b.v)); if (!calm) once(b, () => { let t = -(i % 3) * .14; const run = dt => { t += dt; const q = clamp(t / 1.9, 0, 1); b.v = Math.round(b.dataset.n * (1 - (1 - q) ** 4)); fig0(b, b.v); if (q >= 1) live.delete(run); }; live.add(run); }); });
    /* photos drift gently inside their frames; the Ishq stall turns to colour as it arrives */
    if (!calm) $$('.drift').forEach(f => { const i = $('img', f); during(f, () => { const b = f.getBoundingClientRect(), q = clamp((b.top + b.height / 2 - innerHeight / 2) / (innerHeight / 2 + b.height / 2), -1, 1); i.style.transform = `scale(1.11) translate3d(0,${(q * -4.6).toFixed(2)}%,0)`; }, '60px'); });
    { const st = $('.stall'); new IntersectionObserver(es => st.classList.toggle('lit', es[es.length - 1].intersectionRatio > .5), { threshold: [0, .25, .5, .51, .75, 1] }).observe(st); }

    /* ---------- ventures ---------- */

    const deck = $('.deck'), cards = $$('figure', deck); let order = [0, 1, 2];
    const lay = () => order.forEach((c, d) => { const f = cards[c]; f.style.zIndex = 9 - d; f.style.setProperty('--x', ['0%', '19%', '35%'][d]); f.style.setProperty('--s', [1, .87, .75][d]); f.style.setProperty('--o', [0, .42, .68][d]); f.classList.toggle('front', !d); }); lay();
    const nextCard = () => { const f = cards[order[0]]; f.animate && !calm && f.animate([{ translate: '0 0', opacity: 1 }, { translate: '-26% 0', opacity: 0, offset: .5 }, { translate: '14% 0', opacity: 0, offset: .52 }, { translate: '0 0', opacity: 1 }], { duration: 1100, easing: 'cubic-bezier(.45,0,.15,1)' }); setTimeout(() => { order.push(order.shift()); lay(); }, calm ? 0 : 560); };
    $('.next').onclick = nextCard;
    cards.forEach((f, i) => grab(f, { home: true, ok: () => order[0] === i, end: (dx, dy, moved) => { if (moved < 6 || Math.hypot(dx, dy) > 110) { if (moved < 6) nextCard(); else { order.push(order.shift()); lay(); } } } }));
    $('#clients').innerHTML = `<p>${S.clients.map(c => `<span>${esc(c)}</span>`).join('').repeat(2)}</p>`.repeat(2);

    const iq = $('#v-iq'); let chain; const tray = $('#charms'), loop = $('#chain'), slim = matchMedia('(max-width:900px)'), hang = () => slim.matches ? tray.before(loop) : iq.prepend(loop); hang(); slim.addEventListener('change', hang);
    once(iq, () => { chain = new Chain(loop, calm); if (!calm) during(iq, () => chain.tick(), '0px');
      let q; iq.addEventListener('pointermove', e => { const b = loop.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (q) chain.push(x, y, x - q[0], y - q[1]); q = [x, y]; }, { passive: true }); iq.addEventListener('pointerleave', () => q = null); }, '300px');
    const kinds = { heart: ['Heart', 'Cœur'], star: ['Star', 'Étoile'], moon: ['Moon', 'Lune'], camera: ['Camera', 'Appareil photo'], bike: ['Bike', 'Vélo'], letter: ['Letter E', 'Lettre E'] };
    const trayUp = () => { tray.innerHTML = ''; for (const k of Chain.kinds) { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', T('Thread a charm: ', 'Enfiler une breloque : ') + L(kinds[k])); b.append(Chain.icon(k)); b.onclick = () => chain && chain.add(k); tray.append(b); } const c = document.createElement('button'); c.type = 'button'; c.className = 'undo'; c.textContent = T('Start again', 'Recommencer'); c.onclick = () => chain && chain.clear(); tray.append(c); }; onLang.push(trayUp);

    $('#tools').innerHTML = S.tools.map((t, i) => `<li style="--n:${i}">${esc(t)}</li>`).join('');
    once($('#tools'), () => $('#tools').classList.add('done'));
    const ed = $('#v-ed'), ink = new Ink($('#ink'), calm); { let down = false; const pos = e => { const b = ed.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
      ed.addEventListener('pointerdown', e => { if (e.target.closest('a,button') || e.button) return; down = true; ink.start(...pos(e)); if (e.pointerType === 'mouse') e.preventDefault(); });
      addEventListener('pointermove', e => { if (down) for (const q of e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]) ink.move(...pos(q)); }, { passive: true }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { if (down) { down = false; ink.stop(); } }); $('#wipe').onclick = () => ink.wipe(); if (!calm) { during(ed, dt => ink.tick(dt), '0px'); once(ed, () => setTimeout(() => { if (ink.lines.length || innerWidth < 1000) return; const b = $('.board').getBoundingClientRect(), e = ed.getBoundingClientRect(), l = $('.copy', ed).getBoundingClientRect(); if (b.top - l.bottom > 110) ink.flourish(l.left + 14, (b.top + l.bottom) / 2 - e.top + 42, innerWidth * .32); }, 900), '0px 0px -55% 0px'); } }

    /* as one venture slides over another, the one beneath falls into shadow */
    const vs = $$('.stack .venture'); if (!calm) during($('.stack'), () => vs.forEach((v, i) => { const n = vs[i + 1]; if (n) v.style.setProperty('--shade', (innerWidth >= 1000 && innerHeight >= 700 ? clamp(1 - n.getBoundingClientRect().top / innerHeight, 0, 1) * .7 : 0).toFixed(3)); }));

    /* ---------- roles: one fine line each, on a shared row of years ---------- */
    const bars = $('#bars'), Y0 = 2020, YN = 7;
    /* the name starts where its line starts, or ends where it ends if there is no room */
    const seat = () => { const W = bars.clientWidth; if (innerWidth <= 900) return; $$('.row', bars).forEach(r => { const w = $('.lab', r).offsetWidth, a = +r.dataset.a * W, b = +r.dataset.b * W; r.style.setProperty('--lx', (r.classList.contains('open') ? 0 : a + w < W - 8 ? a : Math.max(0, b - w)) + 'px'); }); };
    const drawBars = () => {
      bars.innerHTML = `<div class="years" aria-hidden="true">${Array.from({ length: YN }, (_, i) => `<b>${Y0 + i}</b>`).join('')}</div>` + S.roles.map((r, i) => { const a = (r.a - Y0) / YN, b = Math.min(1, (r.b - Y0) / YN); return `<div class="row${r.top ? '' : ' rest'}" data-a="${a}" data-b="${b}" style="--a:${(a * 100).toFixed(2)}%;--w:${((b - a) * 100).toFixed(2)}%;--n:${i}"><button type="button" aria-expanded="false" aria-controls="ro${i}"><span class="lab"><b>${esc(L(r.role))}</b><small>${esc(L(r.org))}</small></span><span class="run" aria-hidden="true"><i></i></span></button><div class="more" id="ro${i}"><div><p class="when">${esc(L(r.when))}</p><p>${esc(L(r.text))}</p>${r.links ? '<p class="lnks">' : ''}${(r.links || []).map(k => `<a class="lnk" href="${k[2]}"${k[2][0] === '#' ? '' : ' target="_blank" rel="noopener"'}>${esc(L(k))}</a>`).join(' ')}${r.links ? '</p>' : ''}</div></div></div>`; }).join('');
      $$('.row', bars).forEach(r => { const b = $('button', r), m = $('.more', r); m.inert = true; b.onclick = () => { const o = b.getAttribute('aria-expanded') !== 'true'; $$('.row.open', bars).forEach(x => { if (x !== r) { x.classList.remove('open'); $('button', x).setAttribute('aria-expanded', false); $('.more', x).inert = true; } }); r.classList.toggle('open', o); b.setAttribute('aria-expanded', o); m.inert = !o; seat(); }; }); seat();
    }; const every = $('#every'), says = () => every.textContent = every.getAttribute('aria-expanded') === 'true' ? T('Show only the five', 'N’afficher que les cinq') : T('Show all seventeen roles', 'Voir les dix-sept rôles'); every.onclick = () => { const o = every.getAttribute('aria-expanded') !== 'true'; every.setAttribute('aria-expanded', o); bars.classList.toggle('all', o); says(); seat(); }; onLang.push(says); onLang.push(drawBars); addEventListener('resize', seat); once(bars, () => bars.classList.add('shown'), '0px 0px -25% 0px');
    /* the photography team: a flash for the photo, then the chart opens from the top down */
    if ($('#crew .flash')) { const crew = $('#crew'); once($('.flash', crew), () => crew.classList.add('in'), '0px 0px -30% 0px'); once($('.roll', crew), () => crew.classList.add('told'), '0px 0px -24% 0px'); }

    /* ---------- book ---------- */
    const tome = $('#tome'), vol = $('.vol'); let by = -32, bx = 6, bvy = 0, hold = null, aim = null;
    $('#flip').onclick = () => { aim = (Math.round((by + 32) / 180) + 1) * 180 - 32; bvy = 0; };
    tome.addEventListener('pointerdown', e => { aim = null; hold = [e.clientX, e.clientY]; tome.setPointerCapture(e.pointerId); }); tome.addEventListener('pointermove', e => { if (!hold) return; bvy = (e.clientX - hold[0]) * .5; by += bvy; if (e.pointerType === 'mouse') bx = clamp(bx - (e.clientY - hold[1]) * .3, -35, 35); hold = [e.clientX, e.clientY]; }); ['pointerup', 'pointercancel'].forEach(k => tome.addEventListener(k, () => hold = null));
    const turn = (dt, t) => { if (!hold) { bvy *= .94; by += bvy; const goal = (aim ?? Math.round((by + 32) / 180) * 180 - 32) + (calm ? 0 : Math.sin(t / 1700) * 12 + ($('#tome').getBoundingClientRect().top / innerHeight - .3) * -26); if (Math.abs(bvy) < .4) { by += (goal - by) * (aim === null ? .035 : .055); if (aim !== null && Math.abs(aim - by) < 30) aim = null; bx += (6 - bx) * .03; } } vol.style.transform = `rotateX(${bx}deg) rotateY(${by}deg)`; }; during(tome, turn);

    /* ---------- the story: one age at a time, set in silver in living stone ---------- */
    const climb = $('#climb'), quarry = $('.quarry'), vein = $('.vein'), yo = $('.vein .yo'), chaps = $$('.chap'), ages = $('#ages'), LAST = chaps.length - 1;
    let years, able = !calm && hero.ok, turnTo = 0, at = 0, seen = -1, wideStory = false, spot = null;
    /* carve the "1" once, and the digits that follow it on a reel */
    const carve = () => {
      if (!years || !years.ok) return; const w = vein.clientWidth, h = vein.clientHeight; if (!w || !h) return;
      const g = document.createElement('canvas').getContext('2d'), size = wideStory ? Math.min(h * (h < 780 ? .56 : .64), w * .305) : Math.min(h * .98, w * .47), font = `400 ${size}px ${DISP}`, ds = chaps.map(c => c.dataset.age[1]); g.font = font;
      const m = g.measureText('0123456789'), up = m.actualBoundingBoxAscent, dn = m.actualBoundingBoxDescent, tall = up + dn, one = g.measureText('1').width, wd = ds.map(d => g.measureText(d).width), x = wideStory ? parseFloat(getComputedStyle(climb).getPropertyValue('--x0')) || w * .042 : w * .056, base = (wideStory ? h * .115 : h * .455 - tall / 2) + up;
      const pad = size * .06, cw = Math.max(...wd) + pad * 2, ch = tall * 1.62, y = base - up - (ch - tall) / 2, soft = Math.max(4, size * .035);
      years.setMask(q => { q.font = font; q.textBaseline = 'alphabetic'; q.fillText('1', x, base); }, w, h, soft);
      years.setReel(q => { q.font = font; q.textBaseline = 'alphabetic'; ds.forEach((d, i) => q.fillText(d, (i % 4) * cw + pad, Math.floor(i / 4) * ch + (ch - tall) / 2 + up)); }, x + one - pad, y, cw, ch, w, h, soft);
      spot = { x: x + one, wd, base, size }; if (calm) years.draw();
    };
    const ease = f => { const k = clamp((f - .3) / .4, 0, 1); return k * k * (3 - 2 * k); }, travel = () => climb.offsetHeight - innerHeight;
    const place = () => {
      wideStory = able && innerWidth >= 1000 && innerHeight >= 600; const st = $('#story'); st.classList.toggle('wide', wideStory); st.classList.toggle('band', able && !wideStory); if (!wideStory) chaps.forEach(c => { c.style.cssText = ''; $('.show', c).style.cssText = ''; $('.deed', c).style.cssText = ''; }); carve(); if (able) climbing(.016, 0);
    };
    const climbing = (dt, t) => {
      if (wideStory) { const p = clamp(-climb.getBoundingClientRect().top / travel(), 0, 1) * (LAST + .5) - .15, i = Math.floor(clamp(p, 0, LAST)); turnTo = Math.min(LAST, i + ease(clamp(p, 0, LAST) - i)); at += (turnTo - at) * (1 - Math.pow(.0006, dt)); }
      else { let i = 0; const line = vein.offsetHeight + innerHeight * .3; chaps.forEach((c, j) => { if (c.getBoundingClientRect().top < line) i = j; }); turnTo = i; at += (turnTo - at) * (1 - Math.pow(.018, dt)); }
      if (Math.abs(turnTo - at) < .0008) at = turnTo; if (years) { years.roll = at; years.grow = at * 18.2; }
      if (spot) { const i = Math.min(LAST - 1, Math.floor(at)), f = at - i, wd = spot.wd[i] + ((spot.wd[i + 1] ?? spot.wd[i]) - spot.wd[i]) * f; yo.style.transform = `translate3d(${(spot.x + wd + spot.size * .07).toFixed(1)}px,${spot.base.toFixed(1)}px,0) translateY(-100%)`; }
      if (wideStory) chaps.forEach((c, i) => { const d = at - i, a = Math.abs(d), on = a < .98; c.style.visibility = on ? 'visible' : 'hidden'; if (!on) return; const s = $('.show', c), q = $('.deed', c); s.style.transform = `translate3d(0,${(-d * 62).toFixed(2)}svh,0) rotate(${(d * -5).toFixed(2)}deg) scale(${(1 - a * .14).toFixed(3)})`; s.style.opacity = clamp(1.5 - a * 1.7, 0, 1).toFixed(3); q.style.transform = `translate3d(0,${(-d * 90).toFixed(1)}px,0)`; q.style.opacity = clamp(1 - a * 2.4, 0, 1).toFixed(3); });
      const now = Math.round(at); if (now !== seen) { seen = now; chaps.forEach((c, i) => c.classList.toggle('on', i === now)); $$('button', ages).forEach((b, i) => b.setAttribute('aria-current', i === now)); }
    };
    ages.innerHTML = chaps.map(c => `<button type="button">${c.dataset.age}</button>`).join(''); $$('button', ages).forEach((b, i) => { b.onclick = () => scrollTo({ top: climb.getBoundingClientRect().top + scrollY + travel() * (i + .15) / (LAST + .5), behavior: calm ? 'auto' : 'smooth' }); });
    onLang.push(() => $$('button', ages).forEach((b, i) => b.setAttribute('aria-label', T('Age ', 'À ') + chaps[i].dataset.age + T('', ' ans'))));
    chaps.forEach((c, i) => c.addEventListener('focusin', () => { if (wideStory && Math.round(at) !== i) $$('button', ages)[i].click(); }));
    place(); once($('#story'), () => { years = slab($('#ageStone'), { mode: 3, seed: 23, first: [.62, .1, .2], freq: 8.5, sharp: 2 }, quarry); if (!years.ok) { years = null; able = false; return place(); } $('#story').classList.add('lit'); place(); new ResizeObserver(place).observe(vein); addEventListener('resize', place); document.fonts && document.fonts.ready.then(carve); if (!calm) during(climb, climbing, '10px'); }, '1200px');
    /* ---------- age 14: a tower of websites, fourteen in silver and twenty in stone ---------- */
    if ($('#tower')) { const tower = $('#tower'), spin = $('.turn', tower), MINE = 14, ALL = 34, STEP = 48, mark = chaps.findIndex(c => c.contains(tower));
      const r = (x, y, w, h, o = .8) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" opacity="${o}"/>`, ln = (x, y, w, o = .45) => r(x, y, w, 2, o), dot = (x, y, q, o = .8) => `<circle cx="${x}" cy="${y}" r="${q}" opacity="${o}"/>`;
      const head = r(10, 8, 18, 3) + [104, 120, 136].map(x => ln(x, 8.5, 11)).join('');
      /* nine page layouts, engraved line by line */
      const page = [
        r(10, 28, 58, 6) + r(10, 38, 44, 6) + ln(10, 53, 50) + ln(10, 58, 42) + r(10, 70, 26, 9) + r(86, 22, 64, 66, .3) + dot(118, 50, 15, .75),
        r(38, 26, 84, 6) + r(52, 36, 56, 6) + r(68, 49, 24, 8, .55) + [10, 60, 110].map(x => r(x, 66, 40, 24, .3) + ln(x + 5, 80, 24)).join(''),
        [0, 1, 2, 3].map(i => r(10 + i * 36, 22, 32, 32, [.7, .3, .45, .6][i]) + r(10 + i * 36, 58, 32, 32, [.35, .6, .75, .3][i])).join(''),
        r(10, 20, 140, 70, .24) + dot(118, 42, 11, .9) + `<path d="M10 90 L52 48 L80 76 L98 60 L150 90Z" opacity=".6"/>`,
        r(10, 22, 90, 7) + r(10, 32, 62, 7) + [0, 1, 2, 3, 4, 5].map(i => ln(10, 50 + i * 7, i === 5 ? 34 : 62) + ln(82, 50 + i * 7, i > 3 ? 0 : 66)).join(''),
        [0, 1, 2].map(i => r(44 + i * 36, 22, 32, 46, .26) + dot(60 + i * 36, 44, 9, .75) + ln(44 + i * 36, 74, 22) + ln(44 + i * 36, 80, 12, .8)).join('') + [0, 1, 2, 3, 4].map(i => ln(10, 24 + i * 9, 24)).join(''),
        dot(42, 55, 26, .32) + dot(42, 47, 9, .85) + `<path d="M24 72 a18 15 0 0 1 36 0Z" opacity=".85"/>` + r(84, 34, 58, 6) + ln(84, 48, 62) + ln(84, 54, 56) + ln(84, 60, 60) + r(84, 72, 24, 8, .6),
        [0, 1, 2].map(i => r(10 + i * 48, 24, 26, 13) + ln(10 + i * 48, 42, 34)).join('') + [18, 27, 23, 35, 31, 42, 38].map((h, i) => r(10 + i * 20.5, 92 - h, 14, h, .3 + i * .09)).join(''),
        r(38, 24, 84, 6) + [0, 1, 2, 3, 4].map(i => ln(26, 42 + i * 10, 40, .8) + r(70, 43 + i * 10, 48, .8, .4) + ln(124, 42 + i * 10, 11, .8)).join('')
      ];
      spin.innerHTML = Array.from({ length: ALL }, (_, i) => `<i class="${i < MINE ? 'mine' : ''}"><svg viewBox="0 0 160 100">${head}${page[i * 4 % 9]}</svg></i>`).join('');
      const sheets = [...spin.children]; let w = 0, turned = -20, push = 0, held = null, up = calm ? 1 : 0;
      const size = () => { const W = tower.clientWidth, H = tower.clientHeight; if (!W) return; w = Math.min(W / 3.12, H / 4.08); spin.style.setProperty('--w', w.toFixed(1) + 'px'); set(); };
      /* silver at the foot, stone above it; each page flies in to its own step */
      const set = () => sheets.forEach((s, i) => { const k = clamp((up * (ALL + 12) - i) / 12, 0, 1), e = 1 - (1 - k) ** 3, a = i * STEP, y = ((ALL - 1) / 2 - i) / (360 / STEP) * w * .735; s.style.transform = `rotateY(${(a - (1 - e) * 70).toFixed(2)}deg) translate3d(0,${(y + (1 - e) * w * .9).toFixed(1)}px,${(w * 1.44 * (1 + (1 - e) * .9)).toFixed(1)}px)`; s.k = e; });
      const light = () => { spin.style.transform = `translateZ(${(-w * 1.44).toFixed(1)}px) rotateX(-7deg) rotateY(${turned.toFixed(2)}deg)`; sheets.forEach((s, i) => { const f = (Math.cos((i * STEP + turned) * Math.PI / 180) + 1) / 2; s.style.opacity = (s.k * (.1 + .9 * f ** 1.25)).toFixed(3); }); };
      tower.addEventListener('pointerdown', e => { held = e.clientX; push = 0; tower.setPointerCapture(e.pointerId); }); tower.addEventListener('pointermove', e => { if (held === null) return; push = (e.clientX - held) * .42; turned += push; held = e.clientX; }); ['pointerup', 'pointercancel'].forEach(k => tower.addEventListener(k, () => held = null));
      let far = 0; const turnTower = dt => { const d = wideStory ? at - mark : 0; if (wideStory && Math.abs(d) > .97) { if (up) { up = 0; set(); } return; } if (!w) size(); if (up < 1 && (wideStory ? Math.abs(d) < .62 : tower.getBoundingClientRect().top < innerHeight * .8)) { up = Math.min(1, up + dt / 2.6); set(); } if (held === null) { push *= .95; turned += push + dt * 11; } turned += (d - far) * -46; far = d; light(); };
      new ResizeObserver(() => { size(); light(); }).observe(tower); if (!calm) during(tower, turnTower); }

    const box = $('#box'); $$('button.ph').forEach(b => { b.setAttribute('aria-label', 'Open full size: ' + $('img', b).alt); b.onclick = () => { const i = $('img', box); i.src = b.dataset.full; i.alt = $('img', b).alt; const pan = b.matches('.chart'); box.classList.toggle('pan', pan); box.showModal(); if (pan) { const mid = () => box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2; mid(); i.decode().then(mid, mid); } }; }); box.onclick = () => box.close();

    /* ---------- globe: a plane that never stops flying from flag to flag ---------- */
    const nm = k => L(S.places[k].slice(0, 2)), go = k => `<button type="button" data-k="${k}"><img src="${window.FLAGS[k]}" width="27" height="18" alt="">${esc(nm(k))}</button>`;
    const lists = () => { for (const c of ['af', 'as', 'eu']) $('#' + c).innerHTML = Object.keys(S.places).filter(k => S.places[k][4] === c).map(go).join(''); $('#route').innerHTML = S.route.map((k, i) => `<li>${go(k)}${i ? '' : `<em>${T('now', 'en ce moment')}</em>`}</li>`).join(''); mark(globe && globe.sel); globe && globe.draw(); };
    const mark = k => $$('#world [data-k]').forEach(b => b.classList.toggle('on', b.dataset.k === k)); onLang.push(lists);
    const title = () => { const r = globe && globe.mode === 'route'; const h = $('#world h2'); h.textContent = r ? T('Seven countries, one degree.', 'Sept pays, un diplôme.') : D('g1'); if (h.classList.contains('rise')) words(h); }; onLang.push(title);
    $('#world').addEventListener('click', e => { const k = e.target.closest('[data-k]'), m = e.target.closest('[data-mode]'); if (k && globe) { globe.pick(k.dataset.k); const b = $('#globe').getBoundingClientRect(); if (b.top + b.height * .35 < 60) scrollBy({ top: b.top - 76, behavior: calm ? 'auto' : 'smooth' }); } if (m && globe) { $$('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b === m)); $$('[data-pane]').forEach(p => p.hidden = p.dataset.pane !== m.dataset.mode); globe.set(m.dataset.mode); mark(null); title(); } });
    once($('#globe'), () => { globe = new Globe($('#globe'), S.places, S.route, nm, calm); globe.onpick = mark; if (!calm) during($('#globe'), dt => globe.tick(dt), '0px'); }, '300px');

    /* ---------- the cohort: the camera starts on one person and pulls back to everyone ---------- */
    { const co = $('.cohort'), view = $('.view', co), pic = $('.shot', co), cap = $('p', co), A = 3000 / 1854, at = [.4785, .52]; let q = 0;
      const shot = p => {
        const W = view.clientWidth, H = view.clientHeight, tall = W / H < 1.1, w = tall ? W : Math.max(W, H * A), h = w / A, x = (W - w) / 2, y = tall ? (H - h) * .44 : (H - h) * .5;
        const z = Math.max(5.2, H / h * 1.08), k = clamp((p - .04) / .8, 0, 1), e = k * k * (3 - 2 * k), s = Math.pow(z, 1 - e), m = (s - 1) / (z - 1);
        /* keep him in the middle at first, then let the picture settle; never show past its edges while it still fills the screen */
        let tx = (W / 2) * m + (x + at[0] * w) * (1 - m) - at[0] * w * s, ty = (H / 2) * m + (y + at[1] * h) * (1 - m) - at[1] * h * s;
        if (w * s >= W) tx = clamp(tx, W - w * s, 0); if (h * s >= H) ty = clamp(ty, H - h * s, 0);
        pic.style.width = w + 'px'; pic.style.height = h + 'px'; pic.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${s.toFixed(4)})`; cap.style.top = tall ? y + h + 24 + 'px' : ''; cap.style.bottom = tall ? 'auto' : ''; co.classList.toggle('lit', p > .5); co.classList.toggle('told', p > .7);
      };
      if (calm) co.classList.add('plain', 'lit', 'told'); else during(co, dt => { const r = co.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight), 0, 1); q += (p - q) * (1 - Math.pow(.0012, dt)); if (Math.abs(p - q) < .0004) q = p; shot(q); }, '200px'); }

    /* ---------- your name, set in stone ---------- */
    const who = $('#who'), sheet = $('#yours'); let mine, timer;
    /* until someone types, the stone simply says "Your name" */
    const called = () => who.value.trim() || who.placeholder;
    /* the lettering: one line per word, as large as the slab allows */
    const lettering = (w, h) => { const t = called().split(/\s+/), g = document.createElement('canvas').getContext('2d'); g.font = `400 100px ${DISP}`; const wide = Math.max(...t.map(x => g.measureText(x).width)), size = Math.min(w * .8 / wide * 100, h * .62 / t.length, Math.min(w, h) * .46), lead = size * 1.02; return [size, g2 => { g2.font = `400 ${size}px ${DISP}`; g2.textAlign = 'center'; g2.textBaseline = 'alphabetic'; t.forEach((x, i) => g2.fillText(x, w / 2, h / 2 + (i - (t.length - 1) / 2) * lead + size * .27)); }]; };
    const seedOf = () => Stone.hash(called().toLowerCase()) >>> 0;
    const make = () => { if (!mine || !mine.ok) return; const w = sheet.clientWidth, h = sheet.clientHeight, [size, draw] = lettering(w, h); mine.setSeed(seedOf(), [-.1, .2, .1]); mine.setMask(draw, w, h, Math.max(3, size * .05)); sheet.setAttribute('aria-label', T('A stone wallpaper for ', 'Un fond d’écran en pierre pour ') + called()); if (calm) mine.draw(); };
    once($('#poster'), () => { mine = slab(sheet, { mode: 2, seed: seedOf(), freq: 7, sharp: 2 }); if (!mine.ok) return; if (!calm) mine.open(); make(); let lw = sheet.clientWidth; new ResizeObserver(() => { if (sheet.clientWidth !== lw) { lw = sheet.clientWidth; make(); } }).observe(sheet); }, '-10% 0px');
    onLang.push(() => { if (mine && !who.value.trim()) make(); });
    who.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { make(); if (mine && !calm) mine.open(); }, 260); }); $('#reroll').onclick = () => nextStone(); sheet.onclick = e => { const b = sheet.getBoundingClientRect(); nextStone(mine, e.clientX - b.left, e.clientY - b.top); };
    const save = (w, h) => { const [size, draw] = lettering(w, h), c = Stone.still(w, h, { mode: 2, seed: seedOf(), freq: 7, first: [-.1, .2, .1], light: [.2, .5], mask: draw, soft: size * .05 }); if (!c) { $('#made').textContent = T('This browser can’t draw the stone. Try another one.', 'Ce navigateur ne peut pas dessiner la pierre. Essayez-en un autre.'); return; }
      c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${called().replace(/[^\p{L}\p{N}]+/gu, '-')}-${Stone.now}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); $('#made').textContent = T('Your wallpaper is on its way to your downloads.', 'Votre fond d’écran arrive dans vos téléchargements.'); }, 'image/png'); };
    $('#saveP').onclick = () => save(1290, 2796); $('#saveD').onclick = () => save(2880, 1800);

    /* ---------- contact ---------- */
    let end; once($('#contact'), () => { end = slab($('#endStone'), { seed: 33, first: [.9, .3, .2] }, $('#contact')); }, '300px'); $('#contact').addEventListener('click', e => { if (e.target.closest('.note,.clock') || !end) return; const b = end.c.getBoundingClientRect(); nextStone(end, e.clientX - b.left, e.clientY - b.top); });
    const mail = () => S.email.join('@'), picked = new Set(['marketing']), roleSel = $('#role');
    const form = () => { const M = S.msg[lang], v = roleSel.value || 'brand'; roleSel.innerHTML = Object.entries(M.role).map(([k, r]) => `<option value="${k}"${k === v ? ' selected' : ''}>${esc(r[0])}</option>`).join(''); $('#topics').innerHTML = Object.entries(M.topic).map(([k, t]) => `<button type="button" data-t="${k}" aria-pressed="${picked.has(k)}">${esc(t)}</button>`).join(''); compose(); };
    const compose = () => { const M = S.msg[lang], n = $('#nm').value.trim(), t = Object.keys(M.topic).filter(k => picked.has(k)).map(k => M.topic[k]), j = t.length > 1 ? t.slice(0, -1).join(', ') + ' ' + M.and + ' ' + t.at(-1) : t[0], note = $('#more').value.trim();
      const m = M.hi(n || '…') + M.role[roleSel.value][1] + (j ? M.about(j) : '.') + (note ? ' ' + note : ''); $('#wa').href = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(m)}`; $('#em').href = `mailto:${mail()}?subject=${encodeURIComponent(M.subject)}&body=${encodeURIComponent(m)}`; };
    onLang.push(form); $('#note').addEventListener('input', compose); $('#note').addEventListener('submit', e => e.preventDefault());
    $('#topics').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; picked.has(b.dataset.t) ? picked.delete(b.dataset.t) : picked.add(b.dataset.t); b.setAttribute('aria-pressed', picked.has(b.dataset.t)); compose(); });
    const said = $('#said'); for (const id of ['#wa', '#em']) $(id).addEventListener('click', e => { if (!$('#nm').value.trim()) { e.preventDefault(); said.textContent = T('Add your name first, so I know who’s writing.', 'Ajoutez d’abord votre nom, pour que je sache qui m’écrit.'); $('#nm').focus(); } else said.textContent = ''; });
    $('#copy').onclick = async () => { try { await navigator.clipboard.writeText(mail()); said.textContent = T('Copied: ', 'Copiée : ') + mail(); } catch { said.textContent = mail(); } };
    const clock = () => $('#clock').textContent = T('It’s ', 'Il est ') + new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { hour: 'numeric', minute: '2-digit', timeZone: 'Africa/Kinshasa', hour12: lang !== 'fr' }).format(new Date()) + T(' in Kinshasa.', ' à Kinshasa.'); onLang.push(clock); setInterval(clock, 15000); $('#yr').textContent = new Date().getFullYear();

    /* ---------- header and scroll ---------- */
    const bar = $('.bar'), burger = $('.burger'), done = $('.prog i'), fig = $('.figure'), halves = $$('.name>span'), tones = $$('[data-tone]'); let ly = scrollY;
    const menu = o => { root.classList.toggle('menu', o); burger.setAttribute('aria-expanded', o); }; burger.onclick = () => menu(!root.classList.contains('menu')); $$('.bar nav a').forEach(a => a.addEventListener('click', () => menu(false))); addEventListener('keydown', e => e.key === 'Escape' && menu(false));
    const scroll = () => { const y = scrollY, max = root.scrollHeight - innerHeight, p = clamp(y / max, 0, 1), dy = y - ly; done.style.transform = `scaleX(${p})`; if (Math.abs(dy) > 6 || y < 80) { bar.classList.toggle('up', dy > 0 && y > innerHeight * .5 && !root.classList.contains('menu')); ly = y; } bar.classList.toggle('set', y > innerHeight * .75);
      let on = 'dark'; for (const e of tones) { const b = e.getBoundingClientRect(); if (b.top <= 40 && b.bottom > 40) on = e.dataset.tone; } if (bar.dataset.on !== on) bar.dataset.on = on;
      /* the name parts and the portrait comes forward as the next page slides over */
      if (y < innerHeight * 1.8 && !calm) { const q = clamp(y / innerHeight, 0, 1.2), wide = innerWidth > 900; fig.style.transform = `translate3d(-50%,${wide ? 0 : (y * .12).toFixed(1)}px,0) scale(${(1 + q * .09).toFixed(4)})`; halves.forEach((h, i) => h.style.transform = `translate3d(${((i ? 1 : -1) * q * (wide ? 13 : 9)).toFixed(2)}vw,0,0)`); } };
    addEventListener('scroll', scroll, { passive: true }); scroll();
    if (!calm) { $$('section h2').forEach(h => { if (h.closest('.hero') || h.id === 'two') return; h.classList.add('rise'); once(h, () => h.classList.add('in'), '0px 0px -12% 0px'); }); $$('.photo, .bye, .speech').forEach(e => { e.classList.add('veiled'); once(e, () => e.classList.add('in'), '0px 0px -12% 0px'); }); }

    speak(store.get('es-lang') || (navigator.language || '').slice(0, 2) === 'fr' && 'fr' || 'en'); requestAnimationFrame(frame);
  };

  /* pick something up, drop it. home: it springs back */
  function grab(el, { home = false, ok, end, lift } = {}) {
    let x = 0, y = 0, s = null, m = 0, raf, r = 0, tr = 0; const put = () => { el.style.setProperty('--dx', x + 'px'); el.style.setProperty('--dy', y + 'px'); el.style.setProperty('--dr', r + 'deg'); };
    const ease = () => { r += (tr - r) * .18; tr *= .9; if (home && !s) { x *= .82; y *= .82; } put(); if (s || Math.abs(r) > .05 || (home && Math.hypot(x, y) > .4)) raf = requestAnimationFrame(ease); else { if (home) x = y = 0; r = 0; put(); raf = 0; } };
    el.addEventListener('pointerdown', e => { if (e.button || (ok && !ok())) return; s = [e.clientX - x, e.clientY - y, e.clientX]; m = 0; el.setPointerCapture(e.pointerId); el.classList.add('held'); lift && lift(); if (!raf) raf = requestAnimationFrame(ease); });
    el.addEventListener('pointermove', e => { if (!s) return; const nx = e.clientX - s[0], ny = e.clientY - s[1]; m += Math.abs(nx - x) + Math.abs(ny - y); tr = clamp((nx - x) * 1.1, -16, 16); x = nx; y = ny; });
    const up = () => { if (!s) return; s = null; el.classList.remove('held'); end && end(x, y, m); if (!raf) raf = requestAnimationFrame(ease); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', () => { m = 99; up(); });
  }

  /* wait for the lettering, but never longer than a second and a half */
  Promise.race([Promise.all([document.fonts.load('60px Italiana', 'EmonSavi'), document.fonts.load("60px 'Viaoda Libre'", '0123'), document.fonts.load("450 18px 'Ysabeau Office'")]), new Promise(r => setTimeout(r, 1500))]).then(boot, boot);
})();
