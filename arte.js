// Platos dibujados desde arriba. Cada pieza se dibuja alrededor de (0,0).
const Arte = (() => {
  const azar = s => () => ((s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6D2B79F5 | 0, (s ^ s >>> 14) >>> 0) / 4294967296);
  const r1 = n => Math.round(n * 10) / 10;
  function mancha(rx, ry, semilla, irregular = .1, n = 10, cx = 0, cy = 0) {
    const a = azar(semilla), p = [];
    for (let i = 0; i < n; i++) { const t = i / n * 2 * Math.PI, k = 1 - irregular + a() * irregular * 2; p.push([cx + Math.cos(t) * rx * k, cy + Math.sin(t) * ry * k]); }
    let d = `M${r1(p[0][0])} ${r1(p[0][1])}`;
    for (let i = 0; i < n; i++) {
      const [a0, b, c, e] = [p[(i - 1 + n) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]];
      d += `C${r1(b[0] + (c[0] - a0[0]) / 6)} ${r1(b[1] + (c[1] - a0[1]) / 6)} ${r1(c[0] - (e[0] - b[0]) / 6)} ${r1(c[1] - (e[1] - b[1]) / 6)} ${r1(c[0])} ${r1(c[1])}`;
    }
    return d + 'Z';
  }
  function regar(n, rx, ry, semilla, dibujar) {
    const a = azar(semilla); let s = '';
    for (let i = 0; i < n; i++) { const t = i * 2.39996 + a() * .5, k = Math.sqrt((i + .5) / n); s += dibujar(r1(Math.cos(t) * rx * k), r1(Math.sin(t) * ry * k), Math.round(a() * 180), a()); }
    return s;
  }
  const sombra = (d, dy = 6) => `<path d="${d}" transform="translate(0 ${dy})" fill="#14235a" opacity=".16"/>`;
  const en = (x, y, s, g = 0, k = 1) => `<g transform="translate(${x} ${y}) rotate(${g}) scale(${k})">${s}</g>`;
  const hojas = (n, rx, ry, s) => regar(n, rx, ry, s, (x, y, g) => `<path d="M-5 0Q0 -5 5 0Q0 5 -5 0Z" transform="translate(${x} ${y}) rotate(${g})" fill="#2f7d3b"/>`);

  const P = {
    arroz() { const d = mancha(72, 58, 7, .07, 12); return sombra(d) + `<path d="${d}" fill="#fff3cf"/><path d="${mancha(50, 38, 9, .1, 10, -6, -8)}" fill="#fffbea"/>` + regar(95, 64, 50, 3, (x, y, g, a) => `<path d="M-4 0H4" transform="translate(${x} ${y}) rotate(${g})" stroke="${a > .5 ? '#ead79b' : '#fff'}" stroke-width="3" stroke-linecap="round"/>`); },
    frijol() { const d = mancha(66, 58, 21, .07, 12); return sombra(d) + `<path d="${d}" fill="#5e2018"/>` + regar(34, 54, 46, 5, (x, y, g, a) => `<g transform="translate(${x} ${y}) rotate(${g})"><ellipse rx="10" ry="6.5" fill="${a > .5 ? '#97392a' : '#83301f'}"/><path d="M-5 -2.500Q0 -5 4 -3" stroke="#d98a72" stroke-width="1.800" fill="none" stroke-linecap="round"/></g>`) + hojas(4, 30, 26, 8); },
    lenteja() { const d = mancha(66, 58, 33, .07, 12); return sombra(d) + `<path d="${d}" fill="#7a4a1c"/>` + regar(70, 56, 48, 11, (x, y, g, a) => `<circle cx="${x}" cy="${y}" r="5.500" fill="${a > .5 ? '#b27a34' : '#9a6426'}"/><circle cx="${x - 1.5}" cy="${y - 1.5}" r="1.600" fill="#dcae6a"/>`) + `<circle cx="-18" cy="10" r="9" fill="#ef7a1a"/><circle cx="24" cy="-16" r="8" fill="#ef7a1a"/><circle cx="14" cy="26" r="7" fill="#ef7a1a"/>`; },
    ensalada() { return sombra(mancha(48, 46, 4, .1)) + [[-16, -14, '#5aa845', 41], [16, -10, '#7cc25a', 42], [0, 16, '#4a9639', 43]].map(([x, y, c, s]) => `<path d="${mancha(30, 27, s, .2, 12, x, y)}" fill="${c}"/><path d="M${x - 16} ${y + 6}Q${x} ${y - 4} ${x + 16} ${y - 8}" stroke="#cfeab0" stroke-width="2.500" fill="none" stroke-linecap="round"/>`).join('') + [[-14, 14, 15], [18, 10, 14], [2, -20, 13]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#d93a1e"/><circle cx="${x}" cy="${y}" r="${r - 4}" fill="#f0664a"/><path d="M${x - r + 5} ${y}H${x + r - 5}M${x} ${y - r + 5}V${y + r - 5}" stroke="#ffd0b8" stroke-width="2.500"/>`).join('') + `<circle cx="-24" cy="-12" r="11" fill="none" stroke="#b567a8" stroke-width="3"/><circle cx="26" cy="-18" r="9" fill="none" stroke="#c98abf" stroke-width="3"/>`; },
    tajadas() { return [[-16, -20, -28], [2, 0, -18], [18, 22, -8]].map(([x, y, g]) => en(x, y, `<ellipse rx="42" ry="14" cy="5" fill="#14235a" opacity=".16"/><ellipse rx="42" ry="14" fill="#c56a12"/><ellipse rx="38" ry="11" fill="#f6b91a"/><path d="M-24 -2Q0 -7 24 -1M-18 4Q2 0 20 4" stroke="#d98414" stroke-width="2.500" fill="none" stroke-linecap="round"/>`, g)).join(''); },
    pechuga() { const d = 'M-92 6C-90 -28 -50 -44 -6 -40C44 -44 92 -26 96 4C98 28 58 42 14 38C-30 46 -88 38 -92 6Z'; return sombra(d, 7) + `<path d="${d}" fill="#c9812b"/><path d="M-84 3C-80 -24 -46 -37 -6 -34C42 -38 84 -22 88 2C88 20 54 33 14 30C-28 37 -82 30 -84 3Z" fill="#edb45a"/><path d="M-62 -22L-40 26M-34 -32L-12 30M-4 -33L18 28M28 -33L48 25M56 -27L72 17" stroke="#8a4a17" stroke-width="6" stroke-linecap="round" opacity=".85"/>` + hojas(5, 60, 18, 14) + en(72, 26, P.limon()); },
    carne() { const d = 'M-94 -4C-88 -36 -52 -36 -22 -42C16 -48 70 -40 92 -14C104 8 80 36 40 38C6 40 -24 46 -58 36C-84 30 -98 18 -94 -4Z'; return sombra(d, 7) + `<path d="${d}" fill="#4f2012"/><path d="M-85 -4C-78 -29 -48 -29 -20 -34C16 -40 64 -32 82 -11C92 6 72 28 38 30C6 32 -24 37 -54 28C-76 23 -88 14 -85 -4Z" fill="#7d3a20"/><path d="M-60 -20L-46 24M-32 -28L-16 30M0 -32L14 28M32 -32L44 26M60 -22L68 14" stroke="#35130a" stroke-width="6" stroke-linecap="round"/><path d="M-70 -8Q-40 -26 -8 -24" stroke="#c97b56" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>` + hojas(5, 56, 18, 17); },
    mojarra() { const d = 'M-98 0C-80 -36 -30 -50 22 -36C44 -30 58 -18 68 -8L104 -38C100 -14 100 14 106 38L68 10C54 26 30 38 0 40C-44 44 -82 28 -98 0Z'; return sombra(d, 7) + `<path d="M-30 -40Q0 -64 34 -34ZM-16 38Q4 58 26 34Z" fill="#a85a14"/><path d="${d}" fill="#c9781f"/><path d="M-90 0C-74 -29 -28 -41 20 -29C44 -22 54 -10 62 0C50 18 28 30 0 32C-40 35 -76 23 -90 0Z" fill="#eda63c"/><path d="M-28 -30Q-18 0 -30 28M2 -30Q12 0 0 28M30 -24Q38 0 28 22" stroke="#8f4a0f" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-56 -26Q-44 0 -56 24" stroke="#a85a14" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="-72" cy="-6" r="6" fill="#fff"/><circle cx="-72" cy="-6" r="3" fill="#14235a"/>` + en(50, 34, P.limon()); },
    sobrebarriga() { const d = mancha(94, 44, 61, .08, 12); return sombra(d) + `<path d="${d}" fill="#b8321a"/>` + [-50, -16, 18, 50].map((x, i) => `<path d="${mancha(22, 31, 70 + i, .07, 9, x, i % 2 ? 2 : -3)}" fill="#5e2a17"/><path d="M${x - 6} -20Q${x + 2} 0 ${x - 5} 20M${x + 6} -18Q${x + 12} 0 ${x + 6} 18" stroke="#96543a" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('') + regar(12, 78, 32, 19, (x, y, g) => `<rect x="-5" y="-3" width="10" height="6" rx="3" transform="translate(${x} ${y}) rotate(${g})" fill="#f7d9a0"/>`) + hojas(6, 70, 26, 23); },
    limon: () => `<circle r="17" fill="#4a9639"/><circle r="14" fill="#e9f3a4"/><path d="M0 -12V12M-10.500 -6L10.500 6M-10.500 6L10.500 -6" stroke="#9cc53c" stroke-width="2.500"/>`,
    huevo: () => `<path d="${mancha(42, 38, 51, .12, 9)}" transform="translate(0 5)" fill="#14235a" opacity=".14"/><path d="${mancha(42, 38, 51, .12, 9)}" fill="#fff" stroke="#ecd9b0" stroke-width="2.500"/><circle r="17" fill="#f39a12"/><circle cx="-5" cy="-5" r="5" fill="#ffd05c"/>`,
    arepa: () => `<circle r="44" cy="5" fill="#14235a" opacity=".15"/><circle r="44" fill="#e2b768"/><circle r="38" fill="#fbe6b2"/><path d="M-22 -20L-8 22M0 -26L12 26M20 -20L28 10" stroke="#b9762c" stroke-width="5" stroke-linecap="round" opacity=".75"/>`,
    chorizo: () => `<path d="M-50 6Q0 -26 50 6" stroke="#6d1d10" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M-48 2Q0 -28 48 2" stroke="#a8341d" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M-22 -16L-16 2M2 -20V-1M26 -14L18 3" stroke="#5a150b" stroke-width="4" stroke-linecap="round"/>`,
    aguacate: () => `<path d="M0 -46C20 -34 32 -2 26 18C20 38 -20 38 -26 18C-32 -2 -20 -34 0 -46Z" fill="#2f6b2a"/><path d="M0 -38C15 -28 25 -1 20 15C15 30 -15 30 -20 15C-25 -1 -15 -28 0 -38Z" fill="#cfe07a"/><circle cy="9" r="12" fill="#6b4220"/>`,
    perico: () => { const d = mancha(76, 60, 81, .1, 12); return sombra(d) + `<path d="${d}" fill="#f2b51d"/>` + regar(20, 60, 46, 83, (x, y, g, a) => `<path d="${mancha(13, 9, 90 + Math.round(a * 50), .2, 7)}" transform="translate(${x} ${y}) rotate(${g})" fill="${a > .5 ? '#ffd964' : '#fbc93c'}"/>`) + regar(14, 58, 44, 87, (x, y, g, a) => `<rect x="-5" y="-4" width="10" height="8" rx="2" transform="translate(${x} ${y}) rotate(${g})" fill="${a > .5 ? '#d93a1e' : '#2f7d3b'}"/>`); }
  };

  const plato = (dentro, r = 190) => `<circle cy="10" r="${r}" fill="#14235a" opacity=".22"/><circle r="${r}" fill="#1b3fa0"/><circle r="${r - 9}" fill="#fff"/><circle r="${r * .77}" fill="#eef3fb"/><circle cy="3" r="${r * .75}" fill="#fbfdff"/><path d="M${-r * .72} ${-r * .52}A${r * .89} ${r * .89} 0 0 1 ${-r * .2} ${-r * .87}" stroke="#dbe6f7" stroke-width="7" fill="none" stroke-linecap="round"/>${dentro}`;
  const tazon = (color, dentro) => `<circle cy="8" r="95" fill="#14235a" opacity=".22"/><circle r="95" fill="#1b3fa0"/><circle r="87" fill="#fff"/><circle r="74" fill="#d9e4f5"/><circle cy="2" r="70" fill="${color}"/>${dentro}`;
  const vaso = (color, claro, dentro = '') => `<circle cy="7" r="56" fill="#14235a" opacity=".2"/><circle r="56" fill="#fff" opacity=".92"/><circle r="49" fill="${color}"/><path d="${mancha(40, 38, 12, .08, 11)}" fill="${claro}"/><path d="M-30 -24A38 38 0 0 1 -6 -37" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/>${dentro}`;

  const S = {
    sancocho: () => tazon('#e3ad3a', `<path d="${mancha(56, 54, 31, .08, 11, 0, 2)}" fill="#efc25a"/>` + en(-26, -20, `<circle r="23" fill="#e9a91a"/><circle r="16" fill="#fbdc72"/><circle r="6" fill="#e9a91a"/>` + regar(12, 19, 19, 2, (x, y) => `<circle cx="${x}" cy="${y}" r="2.600" fill="#c98408"/>`)) + `<path d="${mancha(21, 17, 35, .12, 8, 28, -16)}" fill="#fff0b8"/><path d="${mancha(18, 15, 36, .12, 8, -18, 30)}" fill="#fff0b8"/>` + en(22, 26, `<rect x="-24" y="-12" width="48" height="24" rx="9" fill="#7d3a20"/><rect x="-32" y="-5" width="18" height="10" rx="5" fill="#fff5dd"/>`, -24) + hojas(12, 50, 48, 6)),
    ahuyama: () => tazon('#ea7d12', `<path d="${mancha(58, 56, 38, .06, 11, 0, 2)}" fill="#f4942a"/><path d="M-34 6C-30 -30 22 -36 32 -6C40 22 -6 34 -14 12C-20 -8 12 -14 12 4" stroke="#fff3d9" stroke-width="7" fill="none" stroke-linecap="round"/>` + hojas(6, 40, 40, 16)),
    caldo: () => tazon('#d9b469', en(-12, 4, `<rect x="-34" y="-15" width="68" height="30" rx="12" fill="#7d3a20"/><rect x="-46" y="-6" width="24" height="12" rx="6" fill="#fff5dd"/>`, 28) + `<path d="${mancha(20, 17, 35, .12, 8, 32, -22)}" fill="#fff0b8"/><path d="${mancha(18, 16, 39, .12, 8, 26, 34)}" fill="#fff0b8"/>` + hojas(14, 54, 52, 26)),
    arrozleche: () => tazon('#fff1d6', regar(60, 58, 56, 44, (x, y, g) => `<path d="M-4 0H4" transform="translate(${x} ${y}) rotate(${g})" stroke="#fffdf6" stroke-width="4" stroke-linecap="round"/>`) + regar(7, 44, 42, 46, (x, y, g) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="4.500" fill="#5a2b18"/>`) + en(0, 0, `<rect x="-40" y="-6" width="80" height="12" rx="6" fill="#a3572a"/><path d="M-36 0H36" stroke="#74381a" stroke-width="2.500"/>`, -32))
  };
  const lleno = { frijol: 1, lenteja: 1 }, prote = { pechuga: 1, carne: 1, mojarra: 1, sobrebarriga: 1 };
  const enPlato = {
    pericos: () => en(-34, -18, P.perico()) + en(76, 62, P.arepa(), 10, 1.15),
    calentado: () => en(-38, -34, P.arroz(), 0, 1.05) + en(-20, 48, P.frijol(), 0, 1.05) + en(66, -48, P.huevo(), 0, 1.25) + en(84, 52, P.arepa()),
    bandeja: () => en(-62, -58, P.arroz(), 0, .9) + en(48, -62, P.frijol(), 0, .95) + en(-72, 48, P.huevo(), 0, 1.1) + en(8, 88, P.chorizo(), 0, 1.05) + en(104, 32, P.aguacate(), 24, 1.05) + en(12, 20, P.tajadas(), 0, .9)
  };
  const vb = (x, c, extra = '') => `<svg viewBox="${x}" aria-hidden="true" focusable="false" ${extra}>${c}</svg>`;
  function icono(id) {
    if (S[id]) return vb('-104 -104 208 214', S[id]());
    if (lleno[id]) return vb('-104 -104 208 214', plato(en(0, 0, P[id](), 0, 1.05), 100));
    if (prote[id]) return vb('-124 -124 248 254', plato(P[id](), 118));
    if (enPlato[id]) return vb('-200 -200 400 412', plato(enPlato[id]()));
    if (id === 'panela') return vb('-62 -62 124 130', vaso('#b5651d', '#d08a35', en(8, 6, P.limon())));
    if (id === 'mora') return vb('-62 -62 124 130', vaso('#b04a86', '#d989b4'));
    if (id === 'tinto') return vb('-62 -62 124 130', vaso('#2a130b', '#4a2413'));
    return '';
  }
  const pieza = (clase, x, y, c, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="pieza ${clase}">${c}</g></g>`;
  // Mesa completa: sopa, plato armado con lo que se eligió y jugo.
  function mesa({ sopa, principio, proteina }, cambio) {
    const c = g => (cambio === g ? 'cae' : '');
    const dentro = pieza('', -58, -62, P.arroz(), 1.02) + (principio ? pieza(c('principio'), 66, -62, P[principio]()) : '') +
      pieza('', -104, 36, P.ensalada(), .98) + pieza('', 108, 26, P.tajadas(), .82) + (proteina ? pieza(c('proteina'), 8, 88, P[proteina](), 1.06) : '');
    return vb('0 0 560 500', en(236, 300, plato(dentro)) + (sopa ? pieza(c('sopa'), 448, 108, S[sopa]()) : '') + pieza('', 82, 82, vaso('#7c1f4c', '#a63a6c')), 'class="mesa"');
  }
  const olla = (r, color, dentro) => `<circle cy="10" r="${r + 10}" fill="#0a1436" opacity=".35"/><rect x="${-r - 30}" y="-13" width="${2 * r + 60}" height="26" rx="13" fill="#93a4c4"/><circle r="${r + 8}" fill="#c9d4e8"/><circle r="${r}" fill="#8494b5"/><circle r="${r - 6}" fill="${color}"/>${dentro}`;
  function estufa() {
    const f = r => `<circle r="${r}" fill="none" stroke="#f6b91a" stroke-width="6" stroke-dasharray="7 9" opacity=".9"/>`;
    return vb('0 0 640 520', `<rect x="20" y="20" width="600" height="480" rx="30" fill="#0f1c4d"/><rect x="34" y="34" width="572" height="452" rx="20" fill="#223a86"/>` +
      en(190, 170, f(120) + olla(100, '#e3ad3a', en(0, 0, `<path d="${mancha(80, 78, 31, .06, 12)}" fill="#efc25a"/>` + en(-34, -30, `<circle r="24" fill="#e9a91a"/><circle r="16" fill="#fbdc72"/>`) + en(38, 20, `<circle r="22" fill="#e9a91a"/><circle r="15" fill="#fbdc72"/>`) + `<path d="${mancha(24, 19, 35, .12, 8, 34, -38)}" fill="#fff0b8"/><path d="${mancha(22, 18, 36, .12, 8, -28, 38)}" fill="#fff0b8"/>` + hojas(16, 74, 72, 6)))) +
      en(470, 150, f(94) + olla(76, '#5e2018', en(0, 0, P.frijol(), 0, 1.1))) +
      en(190, 392, f(84) + olla(66, '#fff3cf', en(0, 0, P.arroz(), 0, .86))) +
      en(452, 372, f(104) + `<rect x="66" y="-15" width="106" height="30" rx="15" fill="#0a1436" transform="rotate(-24)"/><circle cy="8" r="94" fill="#0a1436" opacity=".35"/><circle r="92" fill="#2c2f3a"/><circle r="80" fill="#454a58"/><circle r="76" fill="#d99a2a"/>` + en(-20, -26, P.tajadas(), 0, .95) + en(16, 28, P.tajadas(), 40, .9)));
  }
  return { icono, mesa, estufa };
})();
