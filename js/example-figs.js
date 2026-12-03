// Sketches for the guide's worked examples, keyed by topic id.
// Plain SVG strings drawn with theme variables, so they follow light and dark.
(() => {
  const INK = 'var(--ink)', MUTED = 'var(--muted)', LINE = 'var(--line-strong)';
  const POS = 'var(--accent)', NEG = 'var(--structure)';
  const f = n => +n.toFixed(1);

  // Arrow from (x1, y1) to (x2, y2) with a filled head.
  function arrow(x1, y1, x2, y2, c = INK, w = 2.2, head = 9) {
    const a = Math.atan2(y2 - y1, x2 - x1), bx = x2 - head * Math.cos(a), by = y2 - head * Math.sin(a);
    const px = Math.sin(a) * head * 0.5, py = -Math.cos(a) * head * 0.5;
    return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(bx)}" y2="${f(by)}" stroke="${c}" stroke-width="${w}"/>` +
      `<path d="M${f(x2)} ${f(y2)}L${f(bx + px)} ${f(by + py)}L${f(bx - px)} ${f(by - py)}z" fill="${c}"/>`;
  }
  // Text: m = math (italic serif), d = mono figure. Subscripts: "E_1" or "X_L".
  function txt(x, y, s, { k = 'm', a = 'start', c = INK, size } = {}) {
    const fam = k === 'd' ? 'DM Mono, monospace' : 'STIX Two Text, serif';
    const fs = size || (k === 'd' ? 13 : 16);
    const body = s.replace(/_(\{[^}]*\}|\S)/g, (_, g) =>
      `<tspan dy="4" font-size="${Math.round(fs * 0.7)}">${g.replace(/[{}]/g, '')}</tspan><tspan dy="-4">​</tspan>`);
    return `<text x="${x}" y="${y}" text-anchor="${a}" font-family="${fam}" font-size="${fs}"` +
      `${k === 'm' ? ' font-style="italic"' : ''} fill="${c}">${body}</text>`;
  }
  const line = (x1, y1, x2, y2, c = INK, w = 1.6, dash = '') =>
    `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  const path = (d, c = INK, w = 1.6, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${extra}/>`;
  // A charge: + in red, − in blue.
  const charge = (x, y, sign, r = 13) => `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--${sign > 0 ? 'plus' : 'minus'}-soft)" stroke="${sign > 0 ? POS : NEG}" stroke-width="1.5"/>` +
    `<text x="${x}" y="${y + 5}" text-anchor="middle" font-family="DM Mono, monospace" font-size="15" fill="${INK}">${sign > 0 ? '+' : '−'}</text>`;
  // Capacitor or battery plates across a wire. dir 'h' = wire runs horizontally.
  const plates = (x, y, dir, gap, l1, l2, w2 = 1.8) => dir === 'h'
    ? line(x - gap / 2, y - l1 / 2, x - gap / 2, y + l1 / 2, INK, 1.8) + line(x + gap / 2, y - l2 / 2, x + gap / 2, y + l2 / 2, INK, w2)
    : line(x - l1 / 2, y - gap / 2, x + l1 / 2, y - gap / 2, INK, 1.8) + line(x - l2 / 2, y + gap / 2, x + l2 / 2, y + gap / 2, INK, w2);
  // Vertical resistor zigzag from y1 to y2 at x.
  function zig(x, y1, y2, n = 6, amp = 7) {
    const h = (y2 - y1) / n; let d = `M${x} ${y1}`;
    for (let i = 0; i < n; i++) d += `L${x + (i % 2 ? -amp : amp)} ${f(y1 + h * (i + 0.5))}`;
    return path(d + `L${x} ${y2}`);
  }
  // Graph frame plus a curve y = fn(t) for t in [0, tMax], value in [0, yMax].
  function graph({ fn, tMax, yMax, xLab, yLab }) {
    const X0 = 44, Y0 = 140, W = 236, H = 108;
    const sx = t => X0 + t / tMax * W, sy = v => Y0 - v / yMax * H;
    let d = '';
    for (let i = 0; i <= 60; i++) { const t = tMax * i / 60; d += (i ? 'L' : 'M') + f(sx(t)) + ' ' + f(sy(fn(t))); }
    const out = arrow(X0, Y0, X0 + W + 10, Y0, LINE, 1.4, 7) + arrow(X0, Y0, X0, Y0 - H - 16, LINE, 1.4, 7) +
      txt(X0 + W + 8, Y0 + 18, xLab, { a: 'end' }) + txt(X0 - 8, Y0 - H - 6, yLab, { a: 'end' }) +
      path(d, NEG, 2.4);
    return { out, sx, sy, X0, Y0 };
  }
  const svg = (label, body, h = 170) =>
    `<svg class="fig" viewBox="0 0 300 ${h}" role="img" aria-label="${label}">${body}</svg>`;

  const figs = {};

  figs.efield = svg('q1 at x = 0, the point at 0.20 m and q2 at 0.40 m; E1 and E2 both point +x',
    line(20, 100, 280, 100, LINE, 1.2) +
    charge(40, 100, 1) + charge(260, 100, -1) +
    `<circle cx="150" cy="100" r="4" fill="${INK}"/>` +
    arrow(150, 66, 196, 66, POS, 2.5) + txt(202, 71, 'E_1') +
    arrow(150, 40, 226, 40, NEG, 2.5) + txt(232, 45, 'E_2') +
    txt(40, 76, 'q_1', { a: 'middle' }) + txt(260, 76, 'q_2', { a: 'middle' }) +
    txt(40, 140, '0', { k: 'd', a: 'middle' }) + txt(150, 140, '0.20', { k: 'd', a: 'middle' }) + txt(260, 140, '0.40 m', { k: 'd', a: 'middle' }));

  figs.potential = svg('A proton starts at rest by the 500 V plate and speeds toward the 0 V plate',
    line(60, 25, 60, 145, POS, 4) + line(240, 25, 240, 145, NEG, 4) +
    [55, 85, 115].map(y => arrow(110, y, 190, y, 'var(--line)', 1.4, 7)).join('') +
    charge(82, 100, 1, 11) + arrow(100, 100, 222, 100, INK, 2.5) + txt(160, 92, 'v', { a: 'middle' }) +
    txt(60, 162, '500 V', { k: 'd', a: 'middle' }) + txt(240, 162, '0 V', { k: 'd', a: 'middle' }) +
    txt(82, 128, 'v = 0', { k: 'd', a: 'middle', c: MUTED, size: 11 }));

  figs.capacitance = svg('12 V battery with 2.0 μF and 6.0 μF in series; 9.0 V across the first, 3.0 V across the second',
    path('M40 40H111M119 40H196M204 40H260V140H40V96M40 84V40') +
    plates(115, 40, 'h', 8, 26, 26) + plates(200, 40, 'h', 8, 26, 26) +
    plates(40, 90, 'v', 12, 28, 14, 3) +
    txt(54, 95, '12 V', { k: 'd' }) +
    txt(115, 20, '2.0 μF', { k: 'd', a: 'middle' }) + txt(200, 20, '6.0 μF', { k: 'd', a: 'middle' }) +
    txt(115, 70, '9.0 V', { k: 'd', a: 'middle', c: NEG }) + txt(200, 70, '3.0 V', { k: 'd', a: 'middle', c: NEG }) +
    txt(160, 112, 'Q = 18 μC', { k: 'd', a: 'middle', c: MUTED }));

  figs.current = svg('Battery with EMF 12 V and internal resistance 0.50 Ω driving a 5.5 Ω load; I = 2.0 A',
    path('M70 30H250V65M250 115V150H70V125M70 95V76M70 64V30') +
    plates(70, 70, 'v', 12, 26, 13, 3) + zig(70, 95, 125, 4, 6) + zig(250, 65, 115) +
    `<rect x="44" y="52" width="52" height="84" fill="none" stroke="${MUTED}" stroke-width="1" stroke-dasharray="4 3"/>` +
    txt(104, 75, 'ε = 12 V', { k: 'd' }) + txt(104, 114, 'r = 0.50 Ω', { k: 'd' }) +
    txt(240, 94, '5.5 Ω', { k: 'd', a: 'end' }) +
    arrow(140, 30, 176, 30, POS, 2.5) + txt(158, 22, 'I', { a: 'middle' }));

  {
    const g = graph({ fn: t => 9 * (1 - Math.exp(-t)), tMax: 3.2, yMax: 10, xLab: 't', yLab: 'V_C' });
    const x = g.sx(2), y = g.sy(9 * (1 - Math.exp(-2)));
    figs.dc = svg('Capacitor voltage rising toward 9.0 V; 7.8 V at t = 2τ',
      line(g.X0, g.sy(9), 280, g.sy(9), LINE, 1, '4 3') + txt(276, g.sy(9) - 6, '9.0 V', { k: 'd', a: 'end', c: MUTED }) +
      g.out + line(x, y, x, g.Y0, MUTED, 1, '3 3') + line(g.X0, y, x, y, MUTED, 1, '3 3') +
      `<circle cx="${f(x)}" cy="${f(y)}" r="4.5" fill="${POS}"/>` +
      txt(x, g.Y0 + 18, '2τ', { a: 'middle' }) + txt(g.X0 + 4, y - 6, '7.8 V', { k: 'd' }) +
      txt(g.sx(1), g.Y0 + 18, 'τ', { a: 'middle', c: MUTED }));
  }

  {
    let xs = '';
    for (let x = 30; x <= 270; x += 40) for (let y = 22; y <= 150; y += 32)
      if (Math.hypot(x - 150, y - 90) > 64 && !(x < 40 && y < 40))
        xs += `<text x="${x}" y="${y + 4}" text-anchor="middle" font-family="DM Mono, monospace" font-size="12" fill="${MUTED}">×</text>`;
    figs.bforce = svg('B into the page; an electron circles clockwise, F points to the center',
      xs + `<circle cx="150" cy="90" r="52" fill="none" stroke="${LINE}" stroke-width="1.4" stroke-dasharray="5 4"/>` +
      line(150, 90, 202, 90, MUTED, 1.2) + txt(176, 84, 'r', { a: 'middle' }) +
      charge(150, 38, -1, 10) + arrow(162, 38, 212, 38, INK, 2.5) + txt(218, 43, 'v') +
      arrow(150, 50, 150, 82, POS, 2.5) + txt(157, 72, 'F') +
      txt(18, 22, 'B', { c: MUTED }));
  }

  figs.bsource = svg('Two parallel wires 5.0 cm apart, currents 10 A and 20 A both upward, pulled toward each other',
    line(100, 20, 100, 135, INK, 2.5) + line(200, 20, 200, 135, INK, 2.5) +
    arrow(100, 70, 100, 30, NEG, 2.5) + arrow(200, 70, 200, 30, NEG, 2.5) +
    txt(92, 40, 'I_1', { a: 'end' }) + txt(208, 40, 'I_2') +
    txt(92, 58, '10 A', { k: 'd', a: 'end', c: MUTED }) + txt(208, 58, '20 A', { k: 'd', c: MUTED }) +
    arrow(100, 95, 136, 95, POS, 2.5) + arrow(200, 95, 164, 95, POS, 2.5) + txt(150, 89, 'F', { a: 'middle' }) +
    line(100, 152, 200, 152, MUTED, 1) + line(100, 146, 100, 158, MUTED, 1) + line(200, 146, 200, 158, MUTED, 1) +
    txt(150, 147, '5.0 cm', { k: 'd', a: 'middle', c: MUTED }));

  {
    let dots = '';
    for (let x = 30; x <= 270; x += 40) for (let y = 22; y <= 150; y += 32)
      if (((x < 80 || x > 220) || (y > 30 && y < 142 && !(x === 150 && y > 60))) && !(x < 50 && y < 40))
        dots += `<circle cx="${x}" cy="${y}" r="5" fill="none" stroke="${MUTED}" stroke-width="1"/><circle cx="${x}" cy="${y}" r="1.4" fill="${MUTED}"/>`;
    figs.induction = svg('Square coil in a field out of the page that is rising; the induced current runs clockwise so its field points into the page',
      dots + `<rect x="92" y="30" width="116" height="112" fill="none" stroke="${INK}" stroke-width="2.5"/>` +
      arrow(130, 30, 172, 30, POS, 2.5) + arrow(208, 66, 208, 108, POS, 2.5) +
      arrow(172, 142, 130, 142, POS, 2.5) + arrow(92, 108, 92, 66, POS, 2.5) + txt(151, 22, 'I', { a: 'middle' }) +
      `<circle cx="150" cy="86" r="11" fill="none" stroke="${POS}" stroke-width="1.6"/>` +
      line(143, 79, 157, 93, POS, 1.6) + line(157, 79, 143, 93, POS, 1.6) +
      txt(150, 118, 'B_{ind}', { a: 'middle', c: POS, size: 14 }) +
      txt(18, 22, 'B ↑', { c: MUTED }));
  }

  {
    const g = graph({ fn: t => 2 * (1 - Math.exp(-t / 0.05)), tMax: 0.17, yMax: 2.25, xLab: 't', yLab: 'i' });
    const x = g.sx(0.05), y = g.sy(2 * (1 - Math.exp(-1)));
    figs.inductance = svg('Current rising toward 2.0 A; the starting slope is 40 A/s and i = 1.26 A at t = τ',
      line(g.X0, g.sy(2), 280, g.sy(2), LINE, 1, '4 3') + txt(276, g.sy(2) - 6, '2.0 A', { k: 'd', a: 'end', c: MUTED }) +
      line(g.X0, g.Y0, g.sx(0.05), g.sy(2), POS, 1.4, '5 3') + txt(g.sx(0.05) - 6, g.sy(2) - 6, '40 A/s', { k: 'd', a: 'end', c: POS }) +
      g.out + line(x, y, x, g.Y0, MUTED, 1, '3 3') + line(g.X0, y, x, y, MUTED, 1, '3 3') +
      `<circle cx="${f(x)}" cy="${f(y)}" r="4.5" fill="${POS}"/>` +
      txt(x, g.Y0 + 18, 'τ', { a: 'middle' }) + txt(g.X0 - 4, y + 4, '1.26', { k: 'd', a: 'end' }));
  }

  figs.ac = svg('Impedance triangle: R = 40 Ω across, net reactance 30 Ω up, Z = 50 Ω along the slope at angle φ',
    `<path d="M40 135H160V45z" fill="var(--grid)" stroke="none"/>` +
    line(40, 135, 160, 135, INK, 2.5) + line(160, 135, 160, 45, POS, 2.5) + line(40, 135, 160, 45, NEG, 2.5) +
    path('M154 135V129H160', MUTED, 1) +
    path(`M72 135A32 32 0 0 0 ${f(40 + 32 * 0.8)} ${f(135 - 32 * 0.6)}`, INK, 1.2) +
    txt(80, 128, 'φ') +
    txt(100, 156, 'R = 40 Ω', { k: 'd', a: 'middle' }) +
    txt(168, 86, 'X_L − X_C', { c: POS }) + txt(168, 104, '= 30 Ω', { k: 'd', c: POS }) +
    txt(92, 80, 'Z = 50 Ω', { k: 'd', a: 'end', c: NEG }));

  {
    let e = '', b = '';
    for (let i = 0; i <= 80; i++) {
      const x = 24 + i * 2.6, s = Math.sin(i / 80 * 4 * Math.PI);
      e += (i ? 'L' : 'M') + f(x) + ' ' + f(95 - 40 * s);
      b += (i ? 'L' : 'M') + f(x - 22 * s) + ' ' + f(95 + 16 * s);
    }
    figs.maxwell = svg('E and B waves at right angles travelling at c toward an absorbing wall',
      line(18, 95, 250, 95, LINE, 1.2) + path(e, POS, 2.2) + path(b, NEG, 2.2) +
      txt(52, 44, 'E', { c: POS }) + txt(22, 128, 'B', { c: NEG }) +
      arrow(120, 22, 180, 22, INK, 2.2) + txt(188, 27, 'c') +
      `<rect x="252" y="30" width="20" height="130" fill="var(--grid)" stroke="${INK}" stroke-width="1.6"/>` +
      [40, 62, 84, 106, 128].map(y => line(252, y + 18, 272, y, MUTED, 1)).join(''));
  }

  window.P2figs = figs;
})();
