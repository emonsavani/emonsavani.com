/* flags.js: every flag on the globe, drawn as a small vector picture (3:2). window.FLAGS.kenya-style codes match data.js */
(() => {
  const r = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`, p = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`, o = (x, y, q, c, e = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${c}" ${e}/>`;
  const star = (x, y, q, c, a = 0, k = .382) => p('M' + Array.from({ length: 10 }, (_, i) => { const t = (-90 + a + i * 36) * Math.PI / 180, z = i % 2 ? q * k : q; return (x + Math.cos(t) * z).toFixed(2) + ' ' + (y + Math.sin(t) * z).toFixed(2); }).join('L') + 'z', c);
  const rays = (x, y, a, b, n, c, w) => p(Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2; return `M${(x + Math.cos(t) * a).toFixed(2)} ${(y + Math.sin(t) * a).toFixed(2)}L${(x + Math.cos(t) * b).toFixed(2)} ${(y + Math.sin(t) * b).toFixed(2)}`; }).join(''), 'none', `stroke="${c}" stroke-width="${w}"`);
  const bands = (...c) => c.map((k, i) => r(0, i * 40 / c.length, 60, 40 / c.length + .1, k)).join(''), cross = (v, h, w, c) => r(v - w / 2, 0, w, 40, c) + r(0, h - w / 2, 60, w, c);
  const art = {
    cd: r(0, 0, 60, 40, '#007fff') + p('M0 40V28L42 0H60V12L18 40z', '#f7d618') + p('M0 40V30.800L46.200 0H60V9.200L13.800 40z', '#ce1021') + star(10, 10, 7.6, '#f7d618'),
    et: bands('#078930', '#fcdd09', '#da121a') + o(30, 20, 11.5, '#0f47af') + star(30, 20.5, 8.4, '#fcdd09') + star(30, 20.5, 5.4, '#0f47af') + rays(30, 20.5, 3.6, 7.4, 5, '#fcdd09', .9),
    ke: r(0, 0, 60, 40, '#fff') + r(0, 0, 60, 11.5, '#111') + r(0, 13.5, 60, 13, '#bb0000') + r(0, 28.5, 60, 11.5, '#006600') + p('M22 5l16 30M38 5 22 35', 'none', 'stroke="#fff" stroke-width="1.8"') + p('M30 6c6 6 6 22 0 28-6-6-6-22 0-28z', '#bb0000', 'stroke="#fff" stroke-width=".8"') + p('M26.200 14c1.800 3 1.800 9 0 12-1-4-1-8 0-12zM33.800 14c-1.800 3-1.800 9 0 12 1-4 1-8 0-12z', '#111') + o(30, 20, 2, '#fff'),
    ao: r(0, 0, 60, 20, '#cc092f') + r(0, 20, 60, 20, '#111') + p('M31 9.500a10.500 10.500 0 1 1-10 16', 'none', 'stroke="#ffcb00" stroke-width="3.200" stroke-dasharray="3 1.300"') + p('M31 9.500a10.500 10.500 0 1 1-10 16', 'none', 'stroke="#ffcb00" stroke-width="2"') + p('M21 14l17 13.500-2 2.500C30 25 24 20 21 14z', '#ffcb00') + star(27.500, 14, 4.2, '#ffcb00', 12),
    ug: bands('#111', '#fcdc04', '#d90000', '#111', '#fcdc04', '#d90000') + o(30, 20, 8.6, '#fff') + p('M28 13.500l1.200-2.600 1 2.300 1.500-2-.2 2.800c1.200.6 1.300 1.900.3 2.700-1 1-.7 2 .6 3 2 1.500 2 4-.3 5.300l.3 2.500h-1.200l-.6-2.300c-2.200 0-3.800-1.300-4.200-3.300l-2-2.200 3 .4c.5-1.500 1.300-2.700 1-4.300z', '#5b5b5b') + o(29.8, 14.6, 1.3, '#d90000'),
    tz: r(0, 0, 60, 40, '#1eb53a') + p('M60 0V40H0z', '#00a3dd') + p('M0 40V25.500L38.300 0H60V14.500L21.700 40z', '#fcd116') + p('M0 40V28.600L42.900 0H60V11.400L17.100 40z', '#111'),
    in: bands('#ff9933', '#fff', '#138808') + o(30, 20, 5.4, 'none', 'stroke="#000080" stroke-width="1.100"') + rays(30, 20, 0, 5.2, 24, '#000080', .42) + o(30, 20, 1.2, '#000080'),
    qa: r(0, 0, 60, 40, '#8a1538') + p('M0 0H17' + Array.from({ length: 9 }, (_, i) => `L23.500 ${((i + .5) * 40 / 9).toFixed(2)}L17 ${((i + 1) * 40 / 9).toFixed(2)}`).join('') + 'H0z', '#fff'),
    tr: r(0, 0, 60, 40, '#e30a17') + o(23, 20, 10, '#fff') + o(25.5, 20, 8, '#e30a17') + star(36, 20, 5.2, '#fff', -90),
    ae: bands('#00732f', '#fff', '#111') + r(0, 0, 15, 40, '#ff0000'),
    gr: Array.from({ length: 9 }, (_, i) => r(0, i * 40 / 9, 60, 40 / 9 + .1, i % 2 ? '#fff' : '#0d5eaf')).join('') + r(0, 0, 22.2, 22.3, '#0d5eaf') + r(8.9, 0, 4.4, 22.3, '#fff') + r(0, 8.9, 22.2, 4.4, '#fff'),
    dk: r(0, 0, 60, 40, '#c8102e') + cross(21, 20, 6, '#fff'),
    ch: r(0, 0, 60, 40, '#da291c') + r(26.200, 8, 7.6, 24, '#fff') + r(18, 16.2, 24, 7.6, '#fff'),
    no: r(0, 0, 60, 40, '#ba0c2f') + cross(21, 20, 10, '#fff') + cross(21, 20, 5, '#00205b'),
    fr: r(0, 0, 20.1, 40, '#0055a4') + r(20, 0, 20.1, 40, '#fff') + r(40, 0, 20, 40, '#ef4135'),
    cn: r(0, 0, 60, 40, '#de2910') + star(10.500, 11, 6.6, '#ffde00') + star(21, 4.6, 2.2, '#ffde00', 23) + star(25, 9, 2.2, '#ffde00', 46) + star(25, 15, 2.2, '#ffde00', 0) + star(21, 19.4, 2.2, '#ffde00', 20),
    ar: bands('#74acdf', '#fff', '#74acdf') + rays(30, 20, 3, 6.2, 16, '#f6b40e', .9) + o(30, 20, 3.5, '#f6b40e', 'stroke="#85340a" stroke-width=".4"'),
    us: Array.from({ length: 13 }, (_, i) => r(0, i * 40 / 13, 60, 40 / 13 + .1, i % 2 ? '#fff' : '#b22234')).join('') + r(0, 0, 26, 21.54, '#3c3b6e') + Array.from({ length: 9 }, (_, j) => Array.from({ length: j % 2 ? 5 : 6 }, (_, i) => star((j % 2 ? 4.3 : 2.2) + i * 4.32, 2.2 + j * 2.14, 1.15, '#fff')).join('')).join(''),
    es: r(0, 0, 60, 40, '#aa151b') + r(0, 10, 60, 20, '#f1bf00')
  };
  window.FLAGS = {}; for (const k in art) window.FLAGS[k] = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40" width="180" height="120">${art[k]}</svg>`);
})();
