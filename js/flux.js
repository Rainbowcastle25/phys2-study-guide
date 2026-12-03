// Flux sim: electric or magnetic flux through a flat surface tilted in a uniform
// field, and through a closed cube (uniform field outside, or a charge / bar
// magnet inside). The physics (solve, steps, quiz) is pure so tests/flux.test.js
// can check it in Node.
(function () {
  'use strict';

  const EPS0 = 8.854e-12;
  const MU0 = 4e-7 * Math.PI;
  const cm = 0.01, nC = 1e-9, DEG = Math.PI / 180;

  const FIELDS = {
    E: { sym: 'E', name: 'electric', unit: 'N/C', fluxU: 'N·m²/C', pool: [150, 200, 250, 300, 400, 500, 600, 800, 1200, 2000] },
    B: { sym: 'B', name: 'magnetic', unit: 'T', fluxU: 'Wb', pool: [0.05, 0.08, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.8, 1.2] }
  };
  // rect: a × b cm; disk: radius a cm; box: cube of side a cm.
  // box with src: a point charge q (nC, E field) or a bar magnet m (A·m², B field) inside.
  const SHAPES = { rect: { name: 'Rectangle', flat: true }, disk: { name: 'Disk', flat: true }, box: { name: 'Closed cube' } };
  const DIM_POOL = [5, 8, 10, 12, 15, 20, 25, 30, 40];
  const RAD_POOL = [3, 4, 5, 6, 8, 10, 12, 15, 20];
  const SIDE_POOL = [5, 8, 10, 12, 15, 20];
  const Q_POOL = [1, 2, 3, 4, 5, 6, 8];
  const M_POOL = [0.5, 1, 2, 3, 5];
  // quiz angles: measured from the normal, or from the plane (then φ = 90° − α)
  const NORMAL_POOL = [20, 25, 30, 35, 40, 45, 50, 55, 60, 70, 120, 135, 150];
  const PLANE_POOL = [15, 20, 25, 30, 35, 40, 50, 60, 70, 75];

  const clean = x => (Math.abs(x) < 1e-12 ? 0 : x);
  function area(p) {
    const a = p.a * cm;
    return p.shape === 'disk' ? Math.PI * a * a : p.shape === 'rect' ? a * p.b * cm : a * a;
  }

  // Solid angle of a rectangle [x1,x2]×[y1,y2] in a plane a distance d from a point
  // whose foot on the plane is the origin.
  const G = (x, y, d) => Math.atan(x * y / (d * Math.sqrt(x * x + y * y + d * d)));
  const omega = (x1, x2, y1, y2, d) => G(x2, y2, d) - G(x1, y2, d) - G(x2, y1, d) + G(x1, y1, d);

  // Flux of a point dipole m x̂ at (cx, 0, 0) through the cube face with outward normal
  // ±(axis), midpoint rule. Faces never come closer than 0.2 s to the dipole.
  function dipoleFace(axis, sg, h, cx, m) {
    const N = 80, step = 2 * h / N, c = MU0 / (4 * Math.PI) * m;
    let sum = 0;
    for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) {
      const u = -h + (a + 0.5) * step, v = -h + (b + 0.5) * step;
      const pt = axis === 0 ? [sg * h, u, v] : axis === 1 ? [u, sg * h, v] : [u, v, sg * h];
      const rx = pt[0] - cx, ry = pt[1], rz = pt[2];
      const r2 = rx * rx + ry * ry + rz * rz, r = Math.sqrt(r2), r5 = r2 * r2 * r;
      const comp = [rx, ry, rz][axis];
      const Bn = c * (3 * rx * comp / r5 - (axis === 0 ? 1 : 0) / (r2 * r));
      sum += sg * Bn;
    }
    return sum * step * step;
  }

  // Returns { A, Aperp, flux } for a flat surface, or { A, faces[6], net } for the cube.
  // Cube faces: uniform field → [n̂, −n̂, û, −û, top, bottom] of the cube turned by φ;
  // source inside → [+x, −x, +y, −y, +z, −z].
  function solve(p) {
    const f = p.F, A = area(p);
    const c = clean(Math.cos(p.phi * DEG)), s = clean(Math.sin(p.phi * DEG));
    if (SHAPES[p.shape].flat) return { A, Aperp: A * c, flux: f * A * c };
    if (!p.src) return { A, faces: [f * A * c, -f * A * c, -f * A * s, f * A * s, 0, 0], net: 0 };
    const h = p.a * cm / 2, cx = (p.off || 0) * p.a * cm;
    if (p.field === 'E') {
      const k = p.q * nC / (4 * Math.PI * EPS0);
      const om = [omega(-h, h, -h, h, h - cx), omega(-h, h, -h, h, h + cx)];
      const side = omega(-h - cx, h - cx, -h, h, h);
      const faces = [...om, side, side, side, side].map(o => k * o);
      return { A, faces, net: p.q * nC / EPS0 };
    }
    const faces = [];
    for (const axis of [0, 1, 2]) for (const sg of [1, -1]) faces.push(dipoleFace(axis, sg, h, cx, p.m));
    // a centered dipole gives the side faces exactly 0; drop the rounding noise
    const big = Math.max(...faces.map(Math.abs));
    return { A, faces: faces.map(v => (Math.abs(v) < 1e-9 * big ? 0 : v)), net: 0 };
  }

  // 3 significant figures, × 10ⁿ outside 0.01…9999.
  function fmt(x) {
    if (x === 0 || !isFinite(x)) return '0';
    const e = Math.floor(Math.log10(Math.abs(x)));
    if (e >= -2 && e <= 3) return String(+x.toPrecision(3)).replace('-', '−');
    const m = x / 10 ** e;
    return `${(+m.toPrecision(3)).toFixed(2).replace('-', '−')} × 10<sup>${String(e).replace('-', '−')}</sup>`;
  }

  // ---- the setup, step by step (HTML strings) ----
  const i = s => `<i>${s}</i>`;
  const e0 = 'ε<sub>0</sub>';
  const frac = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
  const sgn = q => (q > 0 ? '+' : '−') + Math.abs(q);
  const Phi = f => `Φ<sub>${f}</sub>`;
  const fval = p => `${fmt(p.F)} ${FIELDS[p.field].unit}`;
  // the area as an expression in meters, so a worked line rounds only once
  const areaExpr = p => p.shape === 'rect' ? `(${fmt(p.a * cm)} m)(${fmt(p.b * cm)} m)` : `π(${fmt(p.a * cm)} m)²`;
  const FACE_NAMES = { box: ['1 (n̂)', '2 (−n̂)', '3', '4', '5 (top)', '6 (bottom)'], src: ['+x', '−x', '+y', '−y', '+z', '−z'] };
  const faceNames = p => FACE_NAMES[p.src ? 'src' : 'box'];

  function steps(p, res) {
    const F = FIELDS[p.field], f = F.sym, fi = i(f);
    if (SHAPES[p.shape].flat) {
      const sign = res.flux === 0 ? ' <span class="z">(field runs along the surface)</span>' : res.flux < 0 ? ' <span class="z">(field goes in against <b>A</b>)</span>' : '';
      return [
        ['Area vector', `<b>A</b> ⊥ surface, |<b>A</b>| = ${i('A')}`],
        ['Angle', `φ = ${p.phi}° between <b>${f}</b> and <b>A</b>`],
        [i('A'), p.shape === 'rect' ? `${i('ab')} = (${p.a} cm)(${p.b} cm) = ${fmt(res.A)} m²` : `π${i('r')}² = π(${p.a} cm)² = ${fmt(res.A)} m²`],
        ['Flux', `${Phi(f)} = <b>${f}</b>·<b>A</b> = ${fi}${i('A')} cos φ`],
        [Phi(f), `(${fval(p)})·${areaExpr(p)}·(cos ${p.phi}°) = <b>${fmt(res.flux)}</b> ${F.fluxU}${sign}`]
      ];
    }
    const fl = res.faces.map(fmt);
    if (!p.src) return [
      ['Area vectors', `outward on every face, ${i('A')} = ${i('s')}² = ${fmt(res.A)} m²`],
      ['Faces 1, 2', `±${fi}${i('s')}² cos φ = ${fl[0]}, ${fl[1]} ${F.fluxU}`],
      ['Faces 3, 4', `∓${fi}${i('s')}² sin φ = ${fl[2]}, ${fl[3]} ${F.fluxU}`],
      ['Faces 5, 6', `0 <span class="z">(field runs along them)</span>`],
      ['Net', `∮<b>${f}</b>·d<b>A</b> = <b>0</b>`],
      ['Why', p.field === 'E' ? `no charge inside: ${i('Q')}<sub>enc</sub>/${e0} = 0` : 'every field line that goes in comes out']
    ];
    if (p.field === 'E') return [
      ['Law', `∮<b>E</b>·d<b>A</b> = ${frac(`${i('Q')}<sub>enc</sub>`, e0)}`],
      [`${i('Q')}<sub>enc</sub>`, `${i('q')} = ${sgn(p.q)} nC`],
      ['Net', `${frac(i('q'), e0)} = <b>${fmt(res.net)}</b> N·m²/C`],
      ['±x faces', `${fl[0]}, ${fl[1]} N·m²/C`],
      ['±y, ±z', `${fl[2]} N·m²/C each`],
      ['Note', 'the net is the same for any closed surface around q']
    ];
    return [
      ['Law', `∮<b>B</b>·d<b>A</b> = 0`],
      ['N face (+x)', `${fl[0]} Wb`],
      ['S face (−x)', `${fl[1]} Wb`],
      ['4 sides', `${fl[2]} Wb each`],
      ['Net', `<b>0</b> Wb <span class="z">(no magnetic monopoles)</span>`]
    ];
  }

  // ---- quiz mode: a word problem, then one multiple-choice question per step ----
  function problem(p) {
    const F = FIELDS[p.field], fv = `${i(F.sym)} = ${fval(p)}`;
    if (SHAPES[p.shape].flat) {
      const what = p.shape === 'rect'
        ? (p.field === 'B' ? `A flat rectangular loop of wire, ${p.a} cm × ${p.b} cm,` : `A flat rectangular surface, ${p.a} cm × ${p.b} cm,`)
        : (p.field === 'B' ? `A flat circular loop of wire of radius ${p.a} cm` : `A flat disk of radius ${p.a} cm`);
      const ang = p.phrase === 'plane' ? `${90 - p.phi}° angle with the plane of the surface` : `${p.phi}° angle with the surface's area vector <b>A</b>`;
      return `${what} sits in a uniform ${F.name} field ${fv}. The field makes a ${ang}. Take <b>A</b> to point the way drawn. Find the ${F.name} flux through it.`;
    }
    if (!p.src) return `A closed cube ${p.a} cm on a side sits in a uniform ${F.name} field ${fv} that points straight through two opposite faces. Find the flux through each face and the net flux through the cube.`;
    if (p.field === 'E') return `A point charge ${i('q')} = ${sgn(p.q)} nC sits at the center of a closed cube ${p.a} cm on a side. Find the electric flux through the whole cube and through one face.`;
    return `A small bar magnet, magnetic moment ${i('m')} = ${p.m} A·m², sits at the center of a closed cube ${p.a} cm on a side, its north pole facing one face. Find the net magnetic flux through the cube.`;
  }

  const shuffle = (a, rng) => { for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(rng() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
  // options: correct first in `list`; returned shuffled, each { h, ok }
  const opts = (list, rng) => shuffle(list.map((h, n) => ({ h, ok: n === 0 })), rng);
  // a numeric question: the right value plus slips, at least 8% apart, padded with ×2, ÷2 …
  function numOpts(right, cands, unit, rng) {
    const vals = [right];
    for (const v of [...cands, right * 2, right / 2, right * 10, right / 10, -right]) {
      if (vals.length >= 4) break;
      if (isFinite(v) && vals.every(w => Math.abs(v - w) > 0.08 * Math.max(Math.abs(v), Math.abs(w)))) vals.push(v);
    }
    return opts(vals.map(v => `${fmt(v)} ${unit}`), rng);
  }

  // Φ against the angle, for the graph question
  const CURVES = {
    cos: { f: t => Math.cos(t), a: 'Starts at its top, crosses zero at 90°, ends at the bottom at 180°.',
      d: 'Φ = FA cos φ: largest face-on (φ = 0°), zero edge-on (90°), and just as large but negative when the surface is flipped (180°).' },
    abs: { f: t => Math.abs(Math.cos(t)), a: 'A V shape: falls to zero at 90°, then climbs back up. Never negative.' },
    sin: { f: t => Math.sin(t), a: 'Starts at zero, peaks at 90°, back to zero at 180°.' },
    lin: { f: t => 1 - 2 * t / Math.PI, a: 'A straight line from the top at 0° to the bottom at 180°.' }
  };
  function miniGraph(name) {
    const c = CURVES[name], W = 160, H = 92, pl = 14, pb = 14, pt = 8;
    const X = t => pl + (W - pl - 8) * t / Math.PI, Y = v => pt + (H - pt - pb) * (1 - v) / 2;
    let d = '';
    for (let k = 0; k <= 90; k++) { const t = Math.PI * k / 90; d += `${k ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(c.f(t)).toFixed(1)}`; }
    return `<svg class="mini" viewBox="0 0 ${W} ${H}" role="img" aria-label="${c.a}">` +
      `<path class="c-ax" d="M${pl} ${pt}V${H - pb}M${pl} ${Y(0)}H${W - 4}"/><path class="c-R" d="M${X(Math.PI / 2)} ${pt}V${H - pb}"/>` +
      `<path class="c-line" d="${d}"/><text class="c-t" x="${X(Math.PI / 2) - 8}" y="${H - 2}">90°</text>` +
      `<text class="c-t it" x="${W - 12}" y="${Y(0) - 4}">φ</text><text class="c-t it" x="0" y="${pt + 8}">Φ</text></svg>`;
  }

  // The questions for one problem. Each: { id, label, ask, opts: [{ h, ok }], ans, why }.
  function quiz(p, rng = Math.random) {
    const F = FIELDS[p.field], f = F.sym, fi = i(f), res = solve(p), U = F.fluxU, qs = [];
    const add = (id, label, ask, o, ans, why, extra) => qs.push(Object.assign({ id, label, ask, opts: o, ans, why }, extra));

    if (SHAPES[p.shape].flat) {
      add('normal', 'Area vector', `Flux is Φ = ${fi}${i('A')} cos φ. The angle φ is measured between the field and what?`,
        opts(['The area vector, perpendicular (normal) to the surface', 'The plane of the surface itself', 'The longest edge of the surface', 'The vertical'], rng),
        'φ is measured from the normal (the area vector <b>A</b>)',
        'The area vector <b>A</b> points straight out of the surface. φ = 0 means the field hits the surface face-on and the flux is largest.');
      const phi = p.phi, seen = new Set(), angs = [];
      for (const x of [phi, Math.abs(90 - phi), 180 - phi, 90 + phi, 90, 0, 180]) if (x >= 0 && x <= 180 && !seen.has(x) && angs.length < 4) { seen.add(x); angs.push(x); }
      add('angle', 'Angle', 'So what is φ in this problem?', opts(angs.map(x => `φ = ${x}°`), rng), `φ = ${phi}°`,
        p.phrase === 'plane' ? `The problem gives the angle with the <b>plane</b>, ${90 - phi}°. The normal is 90° from the plane, so φ = 90° − ${90 - phi}° = ${phi}°.`
          : `The problem gives the angle with the normal directly, so φ = ${phi}°.`);
      const a = p.a, A = res.A;
      const aC = p.shape === 'rect' ? [a * p.b / 100, 2 * (a + p.b) / 100, A / 2, a * p.b] : [Math.PI * a * a / 100, 2 * Math.PI * a / 100, 4 * A, Math.PI * a * a];
      add('area', i('A'), 'What is the area of the surface, in m²?', numOpts(A, aC, 'm²', rng), `${i('A')} = ${fmt(A)} m²`,
        p.shape === 'rect' ? `${i('A')} = (${fmt(a * cm)} m)(${fmt(p.b * cm)} m) = ${fmt(A)} m². Convert each length to meters first (1 cm² = 10<sup>−4</sup> m²).`
          : `${i('A')} = π${i('r')}² = π(${fmt(a * cm)} m)² = ${fmt(A)} m². Use the radius, not the diameter, and convert to meters first.`);
      add('formula', 'Formula', `Which expression gives the flux ${Phi(f)} for any angle φ?`,
        opts([`${fi}${i('A')} cos φ`, `${fi}${i('A')} sin φ`, `${fi}${i('A')}`, frac(`${fi} cos φ`, i('A'))].map(x => `${Phi(f)} = ${x}`), rng),
        `${Phi(f)} = <b>${f}</b>·<b>A</b> = ${fi}${i('A')} cos φ`,
        `Flux is a dot product. Only the part of the field along <b>A</b>, ${fi} cos φ, goes through the surface. Equivalently, the field sees the area ${i('A')} cos φ.`);
      const units = p.field === 'B' ? ['Wb', 'T', 'T/m²', 'A·m²'] : ['N·m²/C', 'N/C', 'N·m/C', 'C/m²'];
      add('unit', 'Unit', `What unit does ${Phi(f)} come out in?`, opts(units, rng), `${Phi(f)} in ${units[0]}`,
        p.field === 'B' ? 'Field (T) times area (m²): T·m², which is called the weber (Wb).' : 'Field (N/C) times area (m²): N·m²/C, the same as V·m.');
      const c = Math.cos(p.phi * DEG), s = Math.sin(p.phi * DEG);
      add('value', Phi(f), `What is ${Phi(f)}?`,
        numOpts(res.flux, [p.F * A * s, p.F * A, -res.flux, p.F * A * c * 1e4, p.F * A * c * 100], U, rng),
        `${Phi(f)} = <b>${fmt(res.flux)}</b> ${U}`,
        `(${fval(p)})·${areaExpr(p)}·(cos ${p.phi}°) = ${fmt(res.flux)} ${U}` +
          (res.flux < 0 ? '. cos φ < 0 past 90°, so the flux is negative: the field goes in on the side opposite <b>A</b>.' : '.'));
      const cs = ['cos', 'abs', 'sin', 'lin'];
      add('graph', 'Graph', `The surface turns from φ = 0° to 180°. Which graph shows ${Phi(f)}?`, opts(cs.map(miniGraph), rng),
        CURVES.cos.d.replace('FA', fi + i('A')), CURVES.cos.d.replace('FA', fi + i('A')), { graph: true });
      return qs;
    }

    const s2 = `${i('s')}²`, A = res.A;
    if (!p.src) {
      const fs = fi + s2;
      add('dirn', 'Area vectors', 'On a closed surface, which way does each area vector point?',
        opts(['Outward, away from the inside', 'Inward, toward the center', 'Along the field', 'Whichever way makes the flux positive'], rng),
        'Area vectors point outward', 'For a closed surface the normal always points out, so flux out is positive and flux in is negative.');
      add('out', 'Exit face', 'What is the flux through the face where the field leaves the cube?',
        opts([`+${fs}`, `−${fs}`, '0', `+6${fs}`], rng), `${Phi(f)} = +${fs}`, `The field and the outward normal point the same way there: cos 0° = 1, so ${Phi(f)} = +${fs}.`);
      add('outv', 'Value', 'How much is that?', numOpts(p.F * A, [p.F * A * 1e4, p.F * A * 100, 6 * p.F * A], U, rng),
        `${Phi(f)} = <b>${fmt(p.F * A)}</b> ${U}`, `(${fval(p)})(${fmt(p.a * cm)} m)² = ${fmt(p.F * A)} ${U}.`);
      add('in', 'Entry face', 'And through the face where the field enters?',
        opts([`−${fs}`, `+${fs}`, '0', `−6${fs}`], rng), `${Phi(f)} = −${fs}`, `There the outward normal points against the field: cos 180° = −1.`);
      add('side', 'Side faces', 'What is the flux through each of the other four faces?',
        opts(['0', `+${fs}`, `−${fs}`, frac(fs, '4')], rng), 'Side faces: 0', 'The field runs along those faces (cos 90° = 0), so nothing goes through them.');
      add('net', 'Net', 'What is the net flux through the whole cube?',
        opts(['0', `2${fs}`, fs, `6${fs}`], rng), `∮<b>${f}</b>·d<b>A</b> = <b>0</b>`, `+${fs} − ${fs} + 0 + 0 + 0 + 0 = 0.`);
      add('law', 'Why', 'Which statement explains the zero?',
        opts(p.field === 'E'
          ? ['There is no charge inside, so Gauss\'s law gives Q<sub>enc</sub>/ε<sub>0</sub> = 0', 'The field is zero inside the cube', 'Every closed surface has zero electric flux', 'Flux only counts on faces the field hits head-on']
          : ['Field lines never end: every line that enters also leaves (∮B·dA = 0)', 'The field is zero inside the cube', 'Only a changing field makes flux', 'The cube is too small to hold any flux'], rng),
        p.field === 'E' ? 'Gauss\'s law: no enclosed charge, no net flux' : 'Gauss\'s law for magnetism: ∮<b>B</b>·d<b>A</b> = 0',
        p.field === 'E' ? 'The net electric flux through a closed surface is Q<sub>enc</sub>/ε<sub>0</sub>. A uniform field has no charge inside the cube, so what flows in flows out. A charge inside would change that.'
          : 'There are no magnetic monopoles, so magnetic field lines never start or end inside the cube. The net magnetic flux through any closed surface is always 0.');
      return qs;
    }

    if (p.field === 'E') {
      const Q = p.q * nC, net = Q / EPS0, face = net / 6;
      add('law', 'Law', 'Which law gives the net flux through the cube directly?',
        opts(['Gauss\'s law: ∮E·dA = Q<sub>enc</sub>/ε<sub>0</sub>', 'Φ = EA, with E = kq/r² at one face', 'Faraday\'s law: ε = −dΦ/dt', '∮E·dA = 0 for every closed surface'], rng),
        'Gauss\'s law: ∮<b>E</b>·d<b>A</b> = Q<sub>enc</sub>/ε<sub>0</sub>',
        'E is not the same everywhere on a face, so Φ = EA won\'t work. Gauss\'s law skips that: the net flux only depends on the charge inside.');
      add('net', 'Net', 'Written with symbols, the net flux is:', opts([frac(i('q'), e0), frac(i('q'), `4π${e0}`), frac(i('q'), `6${e0}`), '0'], rng),
        `${Phi('E')} = ${frac(i('q'), e0)}`, `The whole charge q is inside, so Q<sub>enc</sub> = q.`);
      add('netv', 'Net value', 'What is the net flux?', numOpts(net, [Q / (4 * Math.PI * EPS0), face, -net, net * 1e9], U, rng),
        `${Phi('E')} = <b>${fmt(net)}</b> ${U}`, `(${fmt(Q)} C)/(8.854 × 10<sup>−12</sup> C²/N·m²) = ${fmt(net)} ${U}.` + (net < 0 ? ' Negative charge: the field points in, so the flux is negative.' : ''));
      add('size', 'Size', 'Would the net flux change if the cube were twice as big?',
        opts(['No: only the enclosed charge matters', 'Yes, 4× bigger: the area grows', 'Yes, 4× smaller: E falls as 1/r²', 'Yes, 2× bigger'], rng),
        'No: same charge, same net flux', 'The area grows as s² and E falls as 1/r², and the two cancel exactly. That is Gauss\'s law.');
      add('face', 'One face', 'Through one face, the flux is:', opts([frac(i('q'), `6${e0}`), frac(i('q'), e0), frac(i('q'), `4${e0}`), frac(i('q'), `3${e0}`)], rng),
        `${Phi('E')} = ${frac(i('q'), `6${e0}`)}`, 'The charge is at the center, so all six faces are alike and share the flux equally.');
      add('facev', 'Face value', 'How much is that?', numOpts(face, [net, net / 4, Q / (4 * Math.PI * EPS0) / 6, -face], U, rng),
        `${Phi('E')} = <b>${fmt(face)}</b> ${U} per face`, `${fmt(net)} / 6 = ${fmt(face)} ${U}.`);
      add('off', 'Off center', 'If q moves off center but stays inside the cube, the net flux:',
        opts([`Stays ${frac(i('q'), e0)}`, 'Gets bigger', 'Gets smaller', 'Becomes 0'], rng), `Net stays ${frac(i('q'), e0)}`,
        'The flux through each face changes (the nearer face gets more flux in size), but the total still counts the same enclosed charge.');
      return qs;
    }

    const N = res.faces[0];
    add('law', 'Law', 'Which law gives the net magnetic flux through a closed surface?',
      opts(['∮B·dA = 0', '∮B·dA = μ<sub>0</sub>I<sub>enc</sub>', '∮B·dA = Q<sub>enc</sub>/ε<sub>0</sub>', '∮B·dA = −dΦ/dt'], rng),
      'Gauss\'s law for magnetism: ∮<b>B</b>·d<b>A</b> = 0', 'Gauss\'s law for magnetism holds for every closed surface, whatever is inside.');
    add('why', 'Why', 'Why is it always zero?',
      opts(['There are no magnetic monopoles: field lines never start or end', 'B is zero outside a magnet', 'The N and S poles sit at the same point', 'A magnet only makes flux when it moves'], rng),
      'No monopoles: field lines never start or end', 'Lines leave the N pole and come back into the S pole. Nothing inside the cube is a source or sink of B, so every line that crosses the cube going out also crosses it going in.');
    add('net', 'Net', 'So the net flux through the cube is:', opts([0, N, 2 * N, -N].map(v => `${fmt(v)} Wb`), rng),
      `${Phi('B')} = <b>0</b> Wb`, `The numbers don't matter: m = ${p.m} A·m² and s = ${p.a} cm only change the flux through each face.`);
    add('nface', 'N face', 'Is the flux through the face in front of the N pole zero too?',
      opts(['No, it is positive: lines leave there', 'Yes, every face has zero flux', 'No, it is negative: lines enter there', 'It can\'t be found'], rng),
      `N face: ${Phi('B')} = +${fmt(N)} Wb (not 0)`, 'Lines pour out of the N pole and through that face, so its flux is positive. Only the total over all faces is 0.');
    add('sides', 'Other faces', 'Then the flux through the other five faces must:',
      opts(['Add up to minus the N face\'s flux', 'Each be zero', 'Add up to the same as the N face', 'Add up to zero'], rng),
      'The other five faces add up to −(N face)', `The lines come back in through the S face and the sides: ${fmt(res.faces.slice(1).reduce((a, b) => a + b, 0))} Wb, cancelling the N face.`);
    add('cut', 'Cut it', 'Snap the magnet in half inside the cube. The net flux:',
      opts(['Stays 0: each half is a whole magnet with its own N and S', 'Becomes positive: you get a lone N pole', 'Becomes negative: you get a lone S pole', 'Becomes half the N face\'s flux'], rng),
      'Still 0', 'Breaking a magnet never isolates a pole. Each piece has both, so there is still no monopole inside.');
    return qs;
  }

  // a random quiz problem for the chosen field and shape
  function randomProblem(field, shape, src, rng = Math.random) {
    const pk = a => a[Math.floor(rng() * a.length)];
    const p = { field, shape, src: shape === 'box' && !!src, F: pk(FIELDS[field].pool), a: 10, b: 10, phi: 0, q: 0, m: 0, off: 0, phrase: 'normal' };
    if (shape === 'rect') { p.a = pk(DIM_POOL); p.b = pk(DIM_POOL); }
    else if (shape === 'disk') p.a = pk(RAD_POOL);
    else p.a = pk(SIDE_POOL);
    if (SHAPES[shape].flat) {
      if (rng() < 0.5) { p.phrase = 'plane'; p.phi = 90 - pk(PLANE_POOL); } else p.phi = pk(NORMAL_POOL);
    }
    if (p.src) { if (field === 'E') p.q = pk(Q_POOL) * (rng() < 0.7 ? 1 : -1); else p.m = pk(M_POOL); }
    return p;
  }

  const api = { FIELDS, SHAPES, EPS0, MU0, solve, steps, problem, quiz, randomProblem, fmt, omega, area };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  if (typeof document === 'undefined') return;

  // ---- page ----
  const $ = s => document.querySelector(s);
  const svg = $('#fSvg'), chart = $('#fChart');
  const CX = 330, CY = 205;
  const pick = a => a[Math.floor(Math.random() * a.length)];

  const st = { field: 'B', shape: 'rect', src: false, F: 0.4, a: 20, b: 30, phi: 30, q: 3, m: 1, off: 0, phrase: 'normal',
    hide: false, shown: 0, quiz: false, qz: null };
  try { st.quiz = /[?&]quiz=1/.test(location.search) || localStorage.getItem('fluxQuiz') === '1'; } catch (e) { /* storage blocked */ }

  // Quiz mode hides each part of the drawing until its question is answered.
  const seen = id => {
    if (!st.quiz || !st.qz) return true;
    const n = st.qz.qs.findIndex(x => x.id === id);
    return n < 0 || n < st.qz.at || (n === st.qz.at && st.qz.picks[n] != null);
  };

  // camera: turned YAW about the vertical and looking down by PITCH, so a vector in the
  // horizontal plane never shrinks below sin(PITCH) of its length on screen
  const YAW = -20 * DEG, PITCH = 30 * DEG, cy = Math.cos(YAW), sy = Math.sin(YAW), cp = Math.cos(PITCH), sp = Math.sin(PITCH);
  const proj = (v, k, ox = 0) => {
    const x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy;
    return [CX + ox + k * x, CY - k * (v[1] * cp - z * sp)];
  };
  const VIEW = [-cp * sy, sp, cp * cy];      // toward the viewer, for hiding back faces
  const rotY = (v, phi) => { const c = Math.cos(phi * DEG), s = Math.sin(phi * DEG); return [v[0] * c - v[2] * s, v[1], v[0] * s + v[2] * c]; };
  const pts = a => a.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const txt = (x, y, s, cls = 'f-lbl') => `<text class="${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}">${s}</text>`;
  const arrow = (x1, y1, x2, y2, cls = 'f-ar') => {
    const a = Math.atan2(y2 - y1, x2 - x1), h = 9, w = 4.5;
    const bx = x2 - h * Math.cos(a), by = y2 - h * Math.sin(a);
    return `<g class="${cls}"><line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}"/>` +
      `<path d="M${x2.toFixed(1)} ${y2.toFixed(1)}L${(bx - w * Math.sin(a)).toFixed(1)} ${(by + w * Math.cos(a)).toFixed(1)}L${(bx + w * Math.sin(a)).toFixed(1)} ${(by - w * Math.cos(a)).toFixed(1)}Z"/></g>`;
  };
  // fmt for SVG text: <sup> doesn't work there, use a raised tspan
  const fmtSvg = x => fmt(x).replace(/ × 10<sup>(.*)<\/sup>/, '×10<tspan dy="-7" font-size="10">$1</tspan>');
  const fieldCls = () => `f-fl ${st.field === 'B' ? 'b' : 'e'}`;

  // uniform field along x: parallel lines across the stage, labeled at the top right
  function fieldLines(k, ox = 0) {
    let o = '';
    const step = 36 / (k * cp), L = 700 / k;
    for (let n = -6; n <= 6; n++) {
      const a = proj([-L, n * step, 0], k, ox), b = proj([L, n * step, 0], k, ox);
      // clip to the stage so the arrowheads stay visible
      const t0 = (14 - a[0]) / (b[0] - a[0]), t1 = (626 - a[0]) / (b[0] - a[0]);
      const p0 = [14, a[1] + t0 * (b[1] - a[1])], p1 = [626, a[1] + t1 * (b[1] - a[1])];
      if (Math.max(p0[1], p1[1]) < 20 || Math.min(p0[1], p1[1]) > 392) continue;
      o += arrow(p0[0], p0[1], p1[0], p1[1], fieldCls());
    }
    return o + txt(604, 22, st.field, 'f-lbl b it');
  }

  function drawFlat(res) {
    const big = st.shape === 'rect' ? Math.max(st.a, st.b) : 2 * st.a, k = 190 / big;
    const u = rotY([0, 0, 1], st.phi), n = rotY([1, 0, 0], st.phi), ox = 70;
    const outline = [];
    if (st.shape === 'rect') {
      for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) outline.push([u[0] * su * st.a / 2, sv * st.b / 2, u[2] * su * st.a / 2]);
    } else for (let t = 0; t < 48; t++) {
      const a = t * 2 * Math.PI / 48, cu = Math.cos(a) * st.a, cv = Math.sin(a) * st.a;
      outline.push([u[0] * cu, cv, u[2] * cu]);
    }
    let o = fieldLines(k, ox);
    // the area the field sees: the surface projected along the field onto a plane behind it
    const xs = -235 / k;
    if (seen('formula')) {
      const sh = outline.map(v => proj([xs, v[1], v[2]], k, ox));
      if (st.shape === 'rect') for (let c = 0; c < 4; c++) { const a = proj(outline[c], k, ox); o += `<line class="f-ray" x1="${a[0]}" y1="${a[1]}" x2="${sh[c][0]}" y2="${sh[c][1]}"/>`; }
      else for (const c of [12, 36]) { const a = proj(outline[c], k, ox); o += `<line class="f-ray" x1="${a[0]}" y1="${a[1]}" x2="${sh[c][0]}" y2="${sh[c][1]}"/>`; }
      o += `<polygon class="f-shadow" points="${pts(sh)}"/>` + txt(sh[0][0] - 20, Math.max(...sh.map(p => p[1])) + 24, 'A |cos φ|', 'f-lbl it sm');
    }
    const front = n[0] * VIEW[0] + n[2] * VIEW[2] >= 0;
    o += `<polygon class="f-surf ${res.flux > 0 ? 'out' : res.flux < 0 ? 'in' : ''}" points="${pts(outline.map(v => proj(v, k, ox)))}"/>`;
    // dimension labels
    if (st.shape === 'rect') {
      const b0 = proj(outline[0], k, ox), b1 = proj(outline[1], k, ox), r1 = proj(outline[2], k, ox);
      o += txt((b0[0] + b1[0]) / 2 - 4, (b0[1] + b1[1]) / 2 + 22, 'a', 'f-lbl it') + txt((b1[0] + r1[0]) / 2 + 8, (b1[1] + r1[1]) / 2 + 5, 'b', 'f-lbl it');
    } else {
      const c0 = proj([0, 0, 0], k, ox), e = proj(outline[0], k, ox);
      o += `<line class="f-dim" x1="${c0[0]}" y1="${c0[1]}" x2="${e[0]}" y2="${e[1]}"/>` + txt((c0[0] + e[0]) / 2 - 4, (c0[1] + e[1]) / 2 - 6, 'r', 'f-lbl it');
    }
    // angle: from the field direction to the normal (or, before that is answered, to the plane)
    const c0 = proj([0, 0, 0], k, ox), L = 0.8 * big, ar = 0.28 * big;
    const arc = (from, to) => {
      const pp = []; for (let t = 0; t <= 24; t++) { const a = (from + (to - from) * t / 24) * DEG; pp.push(proj([ar * Math.cos(a), 0, ar * Math.sin(a)], k, ox)); }
      return `<polyline class="f-arc" points="${pts(pp)}"/>`;
    };
    const fx = proj([L, 0, 0], k, ox);
    o += `<line class="f-ref" x1="${c0[0]}" y1="${c0[1]}" x2="${fx[0]}" y2="${fx[1]}"/>`;
    // the area vector is always drawn: it fixes which side counts as positive
    const tip = proj(n.map(x => x * L), k, ox);
    o += arrow(c0[0], c0[1], tip[0], tip[1], `f-ar n${front ? '' : ' back'}`) + txt(tip[0] - 4, tip[1] - 10, 'A', 'f-lbl b');
    if (seen('angle')) {
      const mid = proj([ar * 1.5 * Math.cos(st.phi / 2 * DEG), 0, ar * 1.5 * Math.sin(st.phi / 2 * DEG)], k, ox);
      o += arc(0, st.phi) + txt(mid[0] - 4, mid[1] + 18, 'φ', 'f-lbl it acc');
    } else if (st.quiz && st.phrase === 'plane') {
      // the angle the problem gives: between the field and the surface itself
      const alpha = 90 - st.phi, mid = proj([ar * 1.5 * Math.cos(-alpha / 2 * DEG), 0, ar * 1.5 * Math.sin(-alpha / 2 * DEG)], k, ox);
      o += arc(0, -alpha) + txt(mid[0] + 4, mid[1] - 6, `${alpha}°`, 'f-lbl sm acc');
    } else if (st.quiz) {
      const mid = proj([ar * 1.5 * Math.cos(st.phi / 2 * DEG), 0, ar * 1.5 * Math.sin(st.phi / 2 * DEG)], k, ox);
      o += arc(0, st.phi) + txt(mid[0] - 4, mid[1] + 18, `${st.phi}°`, 'f-lbl sm acc');
    }
    return o;
  }

  // cube vertices and faces; faces in the same order as solve()
  function cube(h, phi) {
    // uniform field: n̂, −n̂, û, −û, top, bottom (n̂ = x̂ and û = ẑ turned by φ); source: ±x, ±y, ±z
    const N = st.src ? [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]
      : [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]];
    return N.map(nl => {
      const ax = nl.findIndex(x => x !== 0), [p, q] = [0, 1, 2].filter(x => x !== ax);
      const corner = (a, b) => { const v = [0, 0, 0]; v[ax] = nl[ax] * h; v[p] = a * h; v[q] = b * h; return rotY(v, phi); };
      return { n: rotY(nl, phi), v: [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)] };
    });
  }

  function drawBox(res) {
    const h = st.a / 2, k = 90 / h, phi = st.src ? 0 : st.phi, faces = cube(h, phi);
    const names = faceNames(st);
    let o = st.src ? '' : fieldLines(k);
    const showFaces = st.src ? (st.field === 'E' ? seen('facev') : seen('nface')) : seen('net');
    const order = faces.map((f, n) => ({ f, n, d: f.n[0] * VIEW[0] + f.n[1] * VIEW[1] + f.n[2] * VIEW[2] })).sort((a, b) => a.d - b.d);
    const faceSvg = ({ f, n, d }) => {
      const val = res.faces[n], back = d < 0;
      const cls = !showFaces || Math.abs(val) < 1e-9 * Math.max(...res.faces.map(Math.abs)) ? '' : val > 0 ? ' out' : ' in';
      let s = `<polygon class="f-face${back ? ' back' : ''}${cls}" points="${pts(f.v.map(v => proj(v, k)))}"/>`;
      if (!back) {
        const c = proj(f.v.reduce((a, v) => [a[0] + v[0] / 4, a[1] + v[1] / 4, a[2] + v[2] / 4], [0, 0, 0]), k);
        s += txt(c[0], c[1] - 4, names[n].split(' ')[0], 'f-lbl sm mid') + (showFaces ? txt(c[0], c[1] + 16, fmtSvg(val), 'f-val') : '');
      }
      return s;
    };
    const backs = order.filter(x => x.d < 0), fronts = order.filter(x => x.d >= 0);
    o += backs.map(faceSvg).join('');
    if (st.src && st.field === 'E') {
      const cx = st.off * st.a, c = proj([cx, 0, 0], k), pos = st.q > 0;
      // radial field: arrows from the charge out through the faces (in, for negative q)
      const dirs = [];
      for (let j = 0; j < 14; j++) { const y = 1 - 2 * (j + 0.5) / 14, r = Math.sqrt(1 - y * y), t = j * 2.39996; dirs.push([r * Math.cos(t), y, r * Math.sin(t)]); }
      for (const d of dirs) {
        const a = proj([cx + d[0] * h * 0.35, d[1] * h * 0.35, d[2] * h * 0.35], k), b = proj([cx + d[0] * h * 1.5, d[1] * h * 1.5, d[2] * h * 1.5], k);
        o += pos ? arrow(a[0], a[1], b[0], b[1], 'f-fl e') : arrow(b[0], b[1], a[0], a[1], 'f-fl e');
      }
      o += `<circle class="f-q ${pos ? 'p' : 'm'}" cx="${c[0]}" cy="${c[1]}" r="11"/><text class="f-qs" x="${c[0]}" y="${c[1] + 5}">${pos ? '+' : '−'}</text>`;
    } else if (st.src) {
      // dipole field lines r = C sin²θ in the z = 0 plane, closed through the magnet
      const cx = st.off * st.a;
      for (const C of [0.45, 0.75, 1.1, 1.6, 2.9]) for (const sy of [1, -1]) {
        const pp = [];
        for (let t = 6; t <= 174; t += 3) { const th = t * DEG, r = C * h * Math.sin(th) ** 2; pp.push(proj([cx + r * Math.cos(th), sy * r * Math.sin(th), 0], k)); }
        o += `<polyline class="f-loop" points="${pts(pp)}"/>`;
        const top = proj([cx, sy * C * h, 0], k);
        o += arrow(top[0] + 7, top[1], top[0] - 7, top[1], 'f-fl b');
      }
      const ml = 0.28 * h, mh = 0.12 * h;
      { const n0 = proj([cx + ml, 0, 0], k), n1 = proj([1.7 * h, 0, 0], k), s0 = proj([-1.7 * h, 0, 0], k), s1 = proj([cx - ml, 0, 0], k);
        o += arrow(n0[0], n0[1], n1[0], n1[1], 'f-fl b') + arrow(s0[0], s0[1], s1[0], s1[1], 'f-fl b'); }
      const a = proj([cx - ml, mh, 0], k), b = proj([cx, -mh, 0], k), c = proj([cx + ml, -mh, 0], k);
      o += `<rect class="f-mag s" x="${a[0]}" y="${a[1]}" width="${b[0] - a[0]}" height="${b[1] - a[1]}"/>` +
        `<rect class="f-mag n" x="${b[0]}" y="${a[1]}" width="${c[0] - b[0]}" height="${b[1] - a[1]}"/>` +
        txt((a[0] + b[0]) / 2 - 5, (a[1] + b[1]) / 2 + 6, 'S', 'f-ms') + txt((b[0] + c[0]) / 2 - 5, (a[1] + b[1]) / 2 + 6, 'N', 'f-ms');
    }
    o += fronts.map(faceSvg).join('');
    if (!st.src) {
      // outward area vector on face 1
      const c1 = faces[0].n.map(x => x * h), t = faces[0].n.map(x => x * h * 1.9), a = proj(c1, k), b = proj(t, k);
      if (seen('dirn')) o += arrow(a[0], a[1], b[0], b[1], 'f-ar n') + txt(b[0] + 6, b[1] - 4, 'n̂', 'f-lbl b');
    }
    const s0 = proj([h, -h, h], k), s1 = proj([-h, -h, h], k);
    if (st.src || st.phi === 0) o += txt((s0[0] + s1[0]) / 2, s0[1] + 24, 's', 'f-lbl it');
    return o;
  }

  function drawChart(res) {
    const W = 600, H = 150, pl = 30, pb = 22, pt = 10, F = FIELDS[st.field];
    let o = '';
    if (SHAPES[st.shape].flat) {
      const X = t => pl + (W - pl - 20) * t / 180, max = st.F * res.A || 1, Y = v => pt + (H - pt - pb) * (1 - v / max) / 2;
      let d = '';
      for (let t = 0; t <= 180; t += 2) d += `${t ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(st.F * res.A * Math.cos(t * DEG)).toFixed(1)}`;
      o += `<path class="c-ax" d="M${pl} ${pt}V${H - pb}M${pl} ${Y(0)}H${W - 10}"/><path class="c-line" d="${d}"/>` +
        `<path class="c-R now" d="M${X(st.phi)} ${pt}V${H - pb}"/><circle class="c-dot" cx="${X(st.phi)}" cy="${Y(res.flux)}" r="5"/>`;
      for (const t of [0, 90, 180]) o += `<text class="c-t" x="${X(t) - (t ? 12 : 0)}" y="${H - 4}">${t}°</text>`;
      o += `<text class="c-t it" x="${W - 18}" y="${Y(0) - 6}">φ</text><text class="c-t it" x="2" y="${pt + 10}">Φ</text>` +
        `<text class="c-t" x="2" y="${Y(0) + 4}">0</text>`;
    } else {
      const vals = [...res.faces, res.net], names = [...faceNames(st).map(x => x.split(' ')[0]), 'net'];
      const bl = 110, max = Math.max(...vals.map(Math.abs)) || 1, bw = (W - bl - 20) / vals.length, Y = v => pt + (H - pt - pb) * (1 - v / max) / 2;
      o += `<path class="c-ax" d="M${bl} ${Y(0)}H${W - 10}"/>`;
      vals.forEach((v, n) => {
        const x = bl + n * bw + bw * 0.2, y0 = Y(0), y1 = Y(v), net = n === vals.length - 1;
        o += `<rect class="c-bar ${v > 0 ? 'out' : 'in'}${net ? ' net' : ''}" x="${x.toFixed(1)}" y="${Math.min(y0, y1).toFixed(1)}" width="${(bw * 0.6).toFixed(1)}" height="${Math.max(1, Math.abs(y1 - y0)).toFixed(1)}"/>` +
          `<text class="c-t" x="${(x + bw * 0.3 - 8).toFixed(1)}" y="${H - 4}">${names[n]}</text>`;
      });
      o += `<text class="c-t" x="2" y="${Y(0) + 4}">Φ (${F.fluxU})</text>`;
    }
    chart.innerHTML = o;
  }

  // ---- quiz rail ----
  function quizHTML() {
    const z = st.qz, L = 'ABCD';
    const done = z.qs.slice(0, z.at).map((x, n) => {
      const ok = x.opts[z.picks[n]].ok;
      return `<li class="${ok ? 'ok' : 'bad'}"><span class="sk">${x.label}</span><span class="sv">${x.ans}</span>` +
        `<span class="mk" aria-label="${ok ? 'Right' : 'Wrong'}">${ok ? '✓' : '✗'}</span></li>`;
    }).join('');
    let cur;
    if (z.at < z.qs.length) {
      const x = z.qs[z.at], p = z.picks[z.at], ans = p != null;
      cur = `<div class="qcard"><p class="qn">Step ${z.at + 1} of ${z.qs.length} · ${x.label}</p><p class="qtext">${x.ask}</p>` +
        `<div class="opts${x.graph ? ' graphs' : ''}">` + x.opts.map((o, n) =>
          `<button data-o="${n}"${ans ? ' disabled' : ''} class="${ans && o.ok ? 'right' : ans && n === p ? 'wrong' : ''}">` +
          `<span class="k">${L[n]}</span><span class="oh">${o.h}</span></button>`).join('') + '</div>' +
        (ans ? `<p class="why"><b>${x.opts[p].ok ? 'Right.' : 'Not quite.'}</b> ${x.why}</p>` +
          `<button class="primary next" id="fNext">${z.at + 1 < z.qs.length ? 'Next step' : 'Finish'}</button>` : '') + '</div>';
    } else {
      const right = z.qs.filter((x, n) => x.opts[z.picks[n]].ok).length;
      cur = `<div class="qcard end"><p class="qtext"><b>${right} / ${z.qs.length}</b> steps right.</p>` +
        `<button class="primary next" id="fAgain">New problem</button></div>`;
    }
    return `<ol class="qdone">${done}</ol>${cur}`;
  }

  const sel = $('#fShape');
  sel.innerHTML = Object.entries(SHAPES).map(([k, m]) => `<option value="${k}">${m.name}</option>`).join('');

  function render() {
    if (st.quiz) {
      const sig = [st.field, st.shape, st.src, st.F, st.a, st.b, st.phi, st.q, st.m, st.phrase].join('|');
      if (!st.qz || st.qz.sig !== sig) st.qz = { sig, qs: quiz(st), at: 0, picks: [] };
    }
    const F = FIELDS[st.field], flat = SHAPES[st.shape].flat, res = solve(st);
    svg.innerHTML = flat ? drawFlat(res) : drawBox(res);
    drawChart(res);

    $('#fProb').hidden = !st.quiz;
    $('#fQz').hidden = !st.quiz;
    $('#fSteps').hidden = st.quiz;
    $('#fHide').hidden = st.quiz;
    $('#fVals').hidden = st.quiz;
    $('#fQuizBtn').setAttribute('aria-pressed', String(st.quiz));
    $('#fRail').textContent = st.quiz ? 'Quiz' : 'Setup';
    $('.stage .controls').hidden = st.quiz;
    const chartGate = flat ? 'graph' : !st.src ? 'net' : st.field === 'E' ? 'facev' : 'sides';
    $('.chart').hidden = !seen(chartGate);
    if (st.quiz) {
      $('#fProbText').innerHTML = problem(st);
      $('#fQz').innerHTML = quizHTML();
    }

    // config
    sel.value = st.shape;
    document.querySelectorAll('#fField button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === st.field)));
    $('#fSrc').hidden = st.shape !== 'box';
    $('#fSrc [data-s="1"]').textContent = st.field === 'E' ? 'Charge inside' : 'Magnet inside';
    document.querySelectorAll('#fSrc button').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.s === '1') === st.src)));
    $('#fSign').hidden = !(st.src && st.field === 'E');
    document.querySelectorAll('#fSign button').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.s === '+') === (st.q > 0))));
    const dims = st.shape === 'rect' ? `<span><i>a</i> = ${st.a} cm</span><span><i>b</i> = ${st.b} cm</span>` : st.shape === 'disk' ? `<span><i>r</i> = ${st.a} cm</span>` : `<span><i>s</i> = ${st.a} cm</span>`;
    const source = !st.src ? `<span><i>${F.sym}</i> = ${fval(st)}</span>` : st.field === 'E' ? `<span><i>q</i> = ${sgn(st.q)} nC</span>` : `<span><i>m</i> = ${st.m} A·m²</span>`;
    $('#fVals').innerHTML = source + dims;

    // slider: the angle φ, or where the source sits
    const sl = $('#fS');
    if (st.src) { sl.min = -30; sl.max = 30; sl.value = Math.round(st.off * 100); $('#fSLbl').innerHTML = '<i>x</i>'; $('#fSOut').textContent = `${fmt(st.off * st.a)} cm`; }
    else { sl.min = 0; sl.max = 180; sl.value = st.phi; $('#fSLbl').innerHTML = '<i>φ</i>'; $('#fSOut').textContent = `${st.phi}°`; }

    // readouts
    const hid = '<span class="z">?</span>', U = F.fluxU;
    const ro = (id, k, v, gate) => { $(id).innerHTML = `<span class="k">${k}</span><span class="v">${seen(gate) ? v : hid}</span>`; };
    if (flat) {
      ro('#ro1', '<i>A</i>', `<span>${fmt(res.A)}</span> <small>m²</small>`, 'area');
      ro('#ro2', 'φ', `<span>${st.phi}°</span>`, 'angle');
      ro('#ro3', '<i>A</i> cos φ', `<span>${fmt(res.Aperp)}</span> <small>m²</small>`, 'formula');
      ro('#ro4', Phi(F.sym), `<span>${fmt(res.flux)}</span> <small>${U}</small>`, 'value');
    } else if (!st.src) {
      ro('#ro1', '<i>s</i>²', `<span>${fmt(res.A)}</span> <small>m²</small>`, 'outv');
      ro('#ro2', 'φ', `<span>${st.phi}°</span>`, 'dirn');
      ro('#ro3', `${Phi(F.sym)}, face 1`, `<span>${fmt(res.faces[0])}</span> <small>${U}</small>`, 'outv');
      ro('#ro4', `${Phi(F.sym)}, net`, '<span>0</span>', 'net');
    } else if (st.field === 'E') {
      ro('#ro1', '<i>Q</i><sub>enc</sub>', `<span>${fmt(st.q * nC)}</span> <small>C</small>`, 'net');
      ro('#ro2', '<i>s</i>', `<span>${st.a}</span> <small>cm</small>`, 'law');
      ro('#ro3', `${Phi('E')}, +x face`, `<span>${fmt(res.faces[0])}</span> <small>${U}</small>`, 'facev');
      ro('#ro4', `${Phi('E')}, net`, `<span>${fmt(res.net)}</span> <small>${U}</small>`, 'netv');
    } else {
      ro('#ro1', '<i>m</i>', `<span>${st.m}</span> <small>A·m²</small>`, 'law');
      ro('#ro2', '<i>s</i>', `<span>${st.a}</span> <small>cm</small>`, 'law');
      ro('#ro3', `${Phi('B')}, N face`, `<span>${fmt(res.faces[0])}</span> <small>Wb</small>`, 'nface');
      ro('#ro4', `${Phi('B')}, net`, '<span>0</span> <small>Wb</small>', 'net');
    }

    // steps
    const rows = steps(st, res);
    $('#fSteps').innerHTML = rows.map(([k, v], n) => {
      const hidden = st.hide && n >= st.shown;
      return `<li class="${hidden ? 'hid' : ''}"${hidden ? ` tabindex="0" role="button" aria-label="Reveal step ${n + 1}" title="Reveal"` : ''} data-n="${n}">` +
        `<span class="sk">${k}</span><span class="sv">${v}</span></li>`;
    }).join('');
    $('#fHide').setAttribute('aria-pressed', String(st.hide));
    $('#fLaw').hidden = st.quiz;
    $('#fLaw').innerHTML = flat ? `${Phi(F.sym)} = ∫<b>${F.sym}</b>·d<b>A</b>` : st.field === 'E' ? `∮<b>E</b>·d<b>A</b> = <i>Q</i><sub>enc</sub>/ε<sub>0</sub>` : `∮<b>B</b>·d<b>A</b> = 0`;
  }

  // fresh numbers for the current field, shape and source
  function freshNumbers() {
    if (st.quiz) Object.assign(st, randomProblem(st.field, st.shape, st.src));
    else {
      Object.assign(st, randomProblem(st.field, st.shape, st.src), { phrase: 'normal' });
      st.phi = SHAPES[st.shape].flat ? 5 * Math.floor(Math.random() * 37) : st.src ? 0 : 5 * Math.floor(Math.random() * 19);
    }
    st.shown = 0; st.qz = null;
  }
  // New problem: a random shape (and source), same field
  function newProblem() {
    st.shape = pick(Object.keys(SHAPES).filter(k => k !== st.shape || Math.random() < 0.25));
    st.src = st.shape === 'box' && Math.random() < 0.5;
    freshNumbers(); render();
  }

  $('#fField').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { st.field = b.dataset.f; freshNumbers(); render(); } });
  sel.addEventListener('change', () => { st.shape = sel.value; if (st.shape !== 'box') st.src = false; freshNumbers(); render(); });
  $('#fSrc').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { st.src = b.dataset.s === '1'; freshNumbers(); render(); } });
  $('#fSign').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { st.q = Math.abs(st.q) * (b.dataset.s === '+' ? 1 : -1); render(); } });
  $('#fNew').addEventListener('click', newProblem);
  $('#fS').addEventListener('input', e => {
    if (st.quiz) return;
    if (st.src) st.off = +e.target.value / 100; else st.phi = +e.target.value;
    render();
  });
  $('#fHide').addEventListener('click', () => { st.hide = !st.hide; st.shown = 0; render(); });
  $('#fQuizBtn').addEventListener('click', () => {
    st.quiz = !st.quiz;
    try { localStorage.setItem('fluxQuiz', st.quiz ? '1' : '0'); } catch (e) { /* ignore */ }
    if (st.quiz) newProblem(); else { st.off = 0; render(); }
  });
  $('#fQz').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const z = st.qz; if (!z) return;
    if (b.id === 'fAgain') { newProblem(); return; }
    if (b.id === 'fNext') { z.at++; render(); const f = $('#fQz .opts button, #fAgain'); if (f) f.focus(); return; }
    if (b.dataset.o != null && z.picks[z.at] == null) { z.picks[z.at] = +b.dataset.o; render(); const nx = $('#fNext'); if (nx) nx.focus(); }
  });
  const reveal = li => { if (li && li.classList.contains('hid')) { st.shown = Math.max(st.shown, +li.dataset.n + 1); render(); } };
  $('#fSteps').addEventListener('click', e => reveal(e.target.closest('li')));
  $('#fSteps').addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(e.target.closest('li')); const nx = $('#fSteps li.hid'); if (nx) nx.focus(); }
  });

  if (st.quiz) newProblem(); else render();
})();
