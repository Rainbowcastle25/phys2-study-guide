// Point charge sim: 1–3 source charges and a test charge q₀ at P on a cm grid.
// Shows E at P (superposition), F_e = q₀E, V at P, U = q₀V and the energy of the
// whole arrangement, each as a worked step. The physics (solve, steps, problem)
// is pure so tests/charges.test.js can check it in Node.
(function () {
  'use strict';

  const K = 8.99e9;              // N·m²/C², the textbook value students use
  const uC = 1e-6, cm = 0.01;
  const X_MAX = 7, Y_MAX = 4;    // charges stay on this part of the grid (cm)

  // sources: [{x, y, q}] in cm and μC. P: {x, y} in cm. q0 in μC.
  function solve(sources, P, q0) {
    const parts = sources.map(s => {
      const dx = P.x - s.x, dy = P.y - s.y, d = Math.hypot(dx, dy), r = d * cm;
      const Q = s.q * uC;
      const E = K * Q / (r * r);                 // signed: + points away from the charge
      return { dx, dy, d, r, E, mag: Math.abs(E), Ex: E * dx / d, Ey: E * dy / d,
        theta: angle(E * dx, E * dy), V: K * Q / r };
    });
    let Ex = sum(parts.map(p => p.Ex)), Ey = sum(parts.map(p => p.Ey));
    // a component that cancels leaves round-off: call it exactly zero
    const tiny = k => 1e-9 * Math.max(0, ...parts.map(p => Math.abs(p[k])));
    if (Math.abs(Ex) < tiny('Ex')) Ex = 0;
    if (Math.abs(Ey) < tiny('Ey')) Ey = 0;
    const E = Math.hypot(Ex, Ey);
    const potential = sum(parts.map(p => p.V));
    // When signed contributions cancel, suppress only floating-point residue.
    const V = Math.abs(potential) <= 8 * Number.EPSILON * Math.max(0, ...parts.map(p => Math.abs(p.V))) ? 0 : potential;
    const Fx = q0 * uC * Ex, Fy = q0 * uC * Ey;
    // energy of the whole arrangement: every pair once, q₀ included
    const all = sources.concat(q0 ? [{ x: P.x, y: P.y, q: q0 }] : []);
    const pairs = [];
    for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) {
      const r = Math.hypot(all[a].x - all[b].x, all[a].y - all[b].y) * cm;
      pairs.push({ a, b, r, U: K * all[a].q * uC * all[b].q * uC / r });
    }
    return { parts, Ex, Ey, E, theta: angle(Ex, Ey), V, Fx, Fy, F: Math.hypot(Fx, Fy),
      U: q0 * uC * V, pairs, Usys: sum(pairs.map(p => p.U)) };
  }
  const sum = a => a.reduce((s, x) => s + x, 0);
  // degrees counterclockwise from +x, 0 ≤ θ < 360
  function angle(x, y) {
    if (Math.hypot(x, y) < 1e-12) return 0;
    const t = Math.atan2(y, x) * 180 / Math.PI;
    return t < 0 ? t + 360 : t;
  }

  // 3 significant figures, × 10ⁿ outside 0.01…9999.
  function fmt(x) {
    if (x === 0 || !isFinite(x)) return '0';
    const e = Math.floor(Math.log10(Math.abs(x)));
    if (e >= -2 && e <= 3) return String(+x.toPrecision(3)).replace('-', '−');
    const m = x / 10 ** e;
    return `${(+m.toPrecision(3)).toFixed(2).replace('-', '−')} × 10<sup>${String(e).replace('-', '−')}</sup>`;
  }
  const sq = x => x < 0 ? `(${num(x)})²` : `${num(x)}²`;
  const num = x => String(+x.toPrecision(4)).replace('-', '−');
  // a + b − c, with the signs folded in
  const terms = xs => xs.map((x, k) => k === 0 ? fmt(x) : x < 0 ? ` − ${fmt(-x)}` : ` + ${fmt(x)}`).join('');

  // ---- the solution, step by step (HTML strings) ----
  const i = s => `<i>${s}</i>`;
  const sub = (s, n) => `${s}<sub>${n}</sub>`;
  const frac = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
  const deg = t => `${num(Math.round(t * 10) / 10)}°`;
  const qSI = q => `${num(q)} × 10<sup>−6</sup>`;

  function steps(sources, P, q0, res) {
    const n = sources.length, idx = k => n > 1 ? k + 1 : '';
    const qn = k => sub(i('q'), idx(k)), rn = k => sub(i('r'), idx(k)), En = k => sub(i('E'), idx(k));
    const rows = [];
    rows.push([`${i('r')}`, res.parts.map((p, k) =>
      `${rn(k)} = √(${sq(p.dx)} + ${sq(p.dy)}) = <b>${num(Math.round(p.d * 1000) / 1000)}</b> cm`).join('<br>')]);
    res.parts.forEach((p, k) => {
      const dir = sources[k].q > 0 ? 'away from' : 'toward';
      const where = p.mag ? `${dir} ${qn(k)}, θ = ${deg(p.theta)}` : 'no charge, no field';
      rows.push([En(k), `${En(k)} = ${frac(`${i('k')}|${qn(k)}|`, rn(k) + '²')} = ` +
        `${frac(`(8.99 × 10<sup>9</sup>)(${qSI(Math.abs(sources[k].q))})`, `(${num(p.r)})²`)} = <b>${fmt(p.mag)}</b> N/C` +
        `<br><span class="z">${where}</span>`]);
    });
    if (n > 1) rows.push(['Add', `${sub(i('E'), i('x'))} = Σ ${sub(i('E'), i('i'))} cos θ<sub><i>i</i></sub> = ${terms(res.parts.map(p => p.Ex))} = <b>${fmt(res.Ex)}</b> N/C` +
      `<br>${sub(i('E'), i('y'))} = Σ ${sub(i('E'), i('i'))} sin θ<sub><i>i</i></sub> = ${terms(res.parts.map(p => p.Ey))} = <b>${fmt(res.Ey)}</b> N/C`]);
    rows.push([`<b>E</b>`, res.E === 0 && n > 1
      ? `${i('E')} = <b>0</b> <span class="z">(the fields cancel)</span>`
      : (n > 1 ? `${i('E')} = √(${sub(i('E'), i('x'))}² + ${sub(i('E'), i('y'))}²) = ` : `${i('E')} = `) +
        `<b>${fmt(res.E)}</b> N/C${res.E ? `<br><span class="z">θ = ${deg(res.theta)}</span>` : ''}`]);
    const fdir = q0 === 0 || res.F === 0 ? '' : `<br><span class="z">${q0 > 0 ? 'same direction as' : 'opposite to'} <b>E</b>, θ = ${deg(angle(res.Fx, res.Fy))}</span>`;
    rows.push([`<b>F</b><sub>e</sub>`, `${sub(i('F'), 'e')} = |${sub(i('q'), '0')}|${i('E')} = (${qSI(Math.abs(q0))})(${fmt(res.E)}) = <b>${fmt(res.F)}</b> N${fdir}`]);
    // signed charges go in: V is a scalar, no directions
    const vSub = res.parts.map((p, k) => frac(`(8.99 × 10<sup>9</sup>)(${qSI(sources[k].q)})`, num(p.r))).join(' + ');
    rows.push([`${i('V')}`, `${i('V')} = ${n > 1 ? `Σ ${frac(`${i('k')}${sub(i('q'), i('i'))}`, sub(i('r'), i('i')))}` : frac(`${i('k')}${i('q')}`, i('r'))} = ${vSub}` +
      `${n > 1 ? ` = ${terms(res.parts.map(p => p.V))}` : ''} = <b>${fmt(res.V)}</b> V`]);
    rows.push([`${i('U')}`, `${i('U')} = ${sub(i('q'), '0')}${i('V')} = (${qSI(q0)})(${fmt(res.V)}) = <b>${fmt(res.U)}</b> J`]);
    if (res.pairs.length > 1) {
      rows.push([`${sub(i('U'), 'all')}`, `${sub(i('U'), 'all')} = Σ ${frac(`${i('k')}${sub(i('q'), i('i'))}${sub(i('q'), i('j'))}`, sub(i('r'), i('ij')))} ` +
        `= ${terms(res.pairs.map(p => p.U))} = <b>${fmt(res.Usys)}</b> J<br><span class="z">every pair once${q0 ? `, ${sub(i('q'), '0')} included` : ''}</span>`]);
    }
    return rows;
  }

  // ---- random problems (rand() in [0, 1) so tests can seed it) ----
  // Vertices are [x, y, role]. A numeric role indexes the sources, P marks the
  // test point, and a vertex without a role is an unoccupied corner.
  const triangleEdges = [[0, 1], [1, 2], [2, 0]];
  const quadEdges = [[0, 1], [1, 2], [2, 3], [3, 0]];
  const cornerQuad = (w, h) => ({
    pts: [[0, 0, 1], [w, 0, 0], [w, h, 2], [0, h, 'P']], sides: quadEdges, right: [3],
  });
  const SHAPES = {
    line: {
      sizes: [[3, 3], [2, 4], [4, 2], [4, 0]],
      make: (a, b) => b ? { pts: [[-a, 0, 0], [0, 0, 'P'], [b, 0, 1]], sides: [[0, 1], [1, 2]] }
        : { pts: [[-a, 0, 0], [0, 0, 'P']], sides: [[0, 1]] },
    },
    right: {
      sizes: [[3, 4], [4.5, 6]],
      make: (a, b) => ({ pts: [[-a, 0, 0], [0, 0, 'P'], [0, b, 1]], sides: triangleEdges, right: [1] }),
    },
    equi: {
      sizes: [[4], [6]],
      make: a => ({ pts: [[-a / 2, 0, 0], [a / 2, 0, 1], [0, a * Math.sqrt(3) / 2, 'P']],
        sides: triangleEdges, equal: true, sixty: 2 }),
    },
    square: { sizes: [[3], [4], [5]], make: a => ({ ...cornerQuad(a, a), equal: true }) },
    center: {
      sizes: [[4], [6]],
      make: a => ({ pts: [[-a / 2, a / 2, 0], [a / 2, a / 2, 1], [a / 2, -a / 2, 2], [-a / 2, -a / 2], [0, 0, 'P']],
        sides: quadEdges, right: [3], equal: true }),
    },
    rect: { sizes: [[4, 3], [6, 4.5]], make: cornerQuad },
    // Regular hexagon with P at the center: every corner is one side length from P.
    // pattern picks which three of the six corners hold charges.
    hexagon: {
      sizes: [[2, 0], [2, 1], [2, 2], [4, 0], [4, 1], [4, 2]],
      make: (a, pattern) => {
        const held = [[0, 1, 2], [0, 1, 3], [0, 2, 4]][pattern];
        const h = a * Math.sqrt(3) / 2;   // shared values keep the corners exactly symmetric
        const pts = [[a, 0], [a / 2, h], [-a / 2, h], [-a, 0], [-a / 2, -h], [a / 2, -h]].map((p, k) => {
          const role = held.indexOf(k);
          return role >= 0 ? [...p, role] : p;
        });
        return { pts: [...pts, [0, 0, 'P']], sides: pts.map((_, k) => [k, (k + 1) % 6]), equal: true };
      },
    },
    // Parallelogram with a b cm base and 5 cm slanted sides that rise 4 cm over 3 cm;
    // P sits at an acute (corner 0) or obtuse (corner 1) corner with q₁ diagonally opposite.
    // Point 4 is the foot of the height.
    parallelogram: {
      sizes: [[3, 0], [4, 0], [4, 1], [5, 0], [5, 1]],   // not [3, 1]: q₁ would sit straight above P
      make: (b, corner) => {
        const roles = corner ? [1, 'P', 2, 0] : ['P', 1, 0, 2];
        const pts = [[0, 0], [b, 0], [b + 3, 4], [3, 4]].map((p, k) => [...p, roles[k]]);
        return { pts: [...pts, [3, 0]], sides: quadEdges, height: [3, 4] };
      },
    },
  };
  const Q_POOL = [1, 2, 3, 4, 5, 6, 8];
  const pick = (values, rand) => values[Math.floor(rand() * values.length)];

  function placeShape(kind, { pts, ...geometry }, turns, mirror, charge, q0) {
    const rotated = pts.map(([x, y, role]) => {
      if (mirror) x = -x;
      for (let t = 0; t < turns; t++) [x, y] = [-y, x];
      return { x, y, role };
    });
    // Center the arrangement close to the grid origin with whole-centimeter offsets.
    const middle = axis => {
      const values = rotated.map(p => p[axis]);
      return Math.round((Math.min(...values) + Math.max(...values)) / 2);
    };
    const cx = middle('x'), cy = middle('y'), sources = [];
    let P;
    const vertices = rotated.map(({ x, y, role }) => {
      const point = { x: x - cx, y: y - cy };
      if (role === 'P') P = point;
      if (typeof role === 'number') {
        sources[role] = { ...point, q: charge(role) };
        return { ...point, src: sources[role] };
      }
      return { ...point, P: role === 'P' };
    });
    return { sources, P, q0, shape: { kind, pts: vertices, ...geometry } };
  }

  function problem(rand = Math.random, kind = pick(Object.keys(SHAPES), rand)) {
    const def = SHAPES[kind];
    const raw = def.make(...pick(def.sizes, rand));
    const turns = Math.floor(rand() * 4), mirror = rand() < 0.5;
    const q0 = pick([1, 2, 3, 5], rand) * (rand() < 0.7 ? 1 : -1);
    return placeShape(kind, raw, turns, mirror, () => pick(Q_POOL, rand) * (rand() < 0.65 ? 1 : -1), q0);
  }

  const starter = () => placeShape('right', SHAPES.right.make(3, 4), 0, false, k => [4, -3][k], 2);
  const signed = x => x > 0 ? `+${num(x)}` : num(x);
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  function shapeText(shape, sources, P, names) {
    const given = sources.map((s, k) => `${names[k]} = ${signed(s.q)} μC`);
    const all = [given.slice(0, -1).join(', '), given.at(-1)].filter(Boolean).join(' and ');
    if (!shape) return sources.map((s, k) => {
      const dx = s.x - P.x, dy = s.y - P.y;
      const h = dx && `${num(Math.abs(dx))} cm ${dx > 0 ? 'right' : 'left'} of`;
      const v = dy && `${num(Math.abs(dy))} cm ${dy > 0 ? 'above' : 'below'}`;
      return `${given[k]} sits ${h && v ? `${h} and ${v}` : h || v} P.`;
    }).join(' ');
    const [a, b, c] = shape.pts;
    const side = num(distance(a, b));
    switch (shape.kind) {
      case 'line': return sources.length === 1
        ? `${all} and P lie on a line ${side} cm apart.`
        : `${all} lie on a line with P between them. Their distances to P are ${side} and ${num(distance(b, c))} cm, respectively.`;
      case 'right': return `${all} sit at the ends of the ${side} cm and ${num(distance(b, c))} cm legs of a right triangle, respectively. P is at the right angle.`;
      case 'equi': return `${all} sit at two corners of an equilateral triangle with ${side} cm sides. P is the third corner.`;
      case 'square': return `${all} sit at three corners of a square with ${side} cm sides. P is the fourth corner.`;
      case 'center': return `${all} sit at three corners of a square with ${side} cm sides. P is the center of the square.`;
      case 'hexagon': return `${all} sit at three corners of a regular hexagon with ${side} cm sides. P is the center of the hexagon.`;
      case 'parallelogram': return `${all} sit at three corners of a parallelogram. Its base is ${side} cm, its slanted sides are ${num(distance(b, c))} cm and its height is 4 cm. P is the fourth corner.`;
      case 'rect': {
        const horizontal = a.y === b.y;
        const other = num(distance(b, c));
        return `${all} sit at three corners of a rectangle ${horizontal ? side : other} cm wide and ${horizontal ? other : side} cm tall. P is the fourth corner.`;
      }
    }
  }

  // Is the segment from P to this source an edge of the shape?
  const sideToP = (shape, s) => shape?.sides.some(([a, b]) =>
    (shape.pts[a].P && shape.pts[b].src === s) || (shape.pts[b].P && shape.pts[a].src === s));

  // θ (whole degrees) of the vector (x, y) and the line that finds it from tan⁻¹ and the quadrant
  function angleWork(x, y, name) {
    const t = wholeDeg(angle(x, y)), ax = Math.abs(x), ay = Math.abs(y);
    if (ay < 1e-12 * ax || ax < 1e-12 * ay) return `${name} = <b>${t}°</b> <span class="z">(along an axis)</span>`;
    const ref = Math.atan(ay / ax) * 180 / Math.PI;
    const form = x > 0 && y > 0 ? '' : x < 0 && y > 0 ? '180° − ' : x < 0 ? '180° + ' : '360° − ';
    // four figures in, so the shown ratio reproduces the shown reference angle
    const f4 = v => { const e = Math.floor(Math.log10(v)), m = +(v / 10 ** e).toFixed(3); return e >= -2 && e <= 3 ? String(+v.toPrecision(4)) : `${m.toFixed(3)} × 10<sup>${String(e).replace('-', '−')}</sup>`; };
    return `${name} = ${form}tan⁻¹[(${f4(ay)}) / (${f4(ax)})] = ${form}${ref.toFixed(2)}° ≈ <b>${t}°</b>`;
  }
  // whole degrees in 0…359, the same way the answer choices are written
  const wholeDeg = t => ((Math.round(t) % 360) + 360) % 360;

  function quizProblem({ sources, P, q0, shape }, { question, numeric, angleQuestion }) {
    const res = solve(sources, P, q0);
    const n = sources.length, first = res.parts[0];
    const names = n > 1 ? ['q₁', 'q₂', 'q₃'] : ['q'];
    const html = n > 1 ? k => `<i>q</i><sub>${k + 1}</sub>` : () => '<i>q</i>';
    const givens = shapeText(shape, sources, P, names);
    const SI = x => `${num(x)} × 10<sup>−6</sup>`;
    const kq = q => `(8.99 × 10<sup>9</sup>)(${SI(q)})`;
    const r1 = n > 1 ? '<i>r</i><sub>1</sub>' : '<i>r</i>';
    const E1 = n > 1 ? '<i>E</i><sub>1</sub>' : '<i>E</i>';
    const th1 = n > 1 ? 'θ<sub>1</sub>' : 'θ';
    const away = sources[0].q > 0;
    const dirX = (away ? 1 : -1) * first.dx, dirY = (away ? 1 : -1) * first.dy;   // legs in cm
    const steps = [];
    const add = (step, symbol, work, focus) => steps.push(Object.assign(step, { symbol, work, focus }));

    const onSide = sideToP(shape, sources[0]);
    const ax = num(Math.abs(first.dx)), ay = num(Math.abs(first.dy));
    const legs = shape?.kind === 'center' ? 'Each leg is half the side length of the square.'
      : shape?.kind === 'hexagon' ? 'A regular hexagon is six equilateral triangles, so each corner is one side length from the center.'
      : shape?.kind === 'parallelogram' ? `The slanted 5 cm side rises 4 cm, so it leans √(5² − 4²) = 3 cm. That gives a right triangle with legs ${ax} cm and ${ay} cm.`
      : `Use a right triangle with legs ${ax} cm and ${ay} cm.`;
    const direct = shape?.kind === 'line' ? 'Use the distance given in the problem.' : `P and ${names[0]} are joined by a side of the shape.`;
    add(numeric('Distance', `How far is P from ${names[0]}?`, first.d, 'cm', fmt, onSide ? direct : legs,
      'distance', [Math.abs(first.dx) + Math.abs(first.dy), Math.max(Math.abs(first.dx), Math.abs(first.dy)), first.d ** 2], true),
    r1, onSide ? `${direct}<br>${r1} = <b>${fmt(first.d)} cm</b>`
      : shape?.kind === 'hexagon' ? `${legs}<br>${r1} = <b>${fmt(first.d)} cm</b>`
      : `${shape?.kind === 'center' || shape?.kind === 'parallelogram' ? legs + '<br>' : ''}${r1} = √(${ax}² + ${ay}²) = <b>${fmt(first.d)} cm</b>`);
    add(angleQuestion('Direction', `Which way does the field from ${names[0]} point at P?`, first.theta,
      [first.theta + 180, 180 - first.theta, -first.theta],
      `${away ? 'A positive' : 'A negative'} source’s field points ${away ? 'away from' : 'toward'} it.`, n > 1 ? 'direction' : 'direction theta'),
    th1, `${html(0)} is ${away ? 'positive, so the field points away from it' : 'negative, so the field points toward it'}.<br>` +
      angleWork(dirX, dirY, th1), 'theta1');
    add(numeric(n > 1 ? 'Coulomb’s law' : 'Field', `What is the magnitude of the field from ${names[0]} at P?`, first.mag, 'N/C', fmt,
      'Use E = k|q|/r² with charge in coulombs and distance in meters.', n > 1 ? 'part' : 'part E', [], true),
    E1, `${E1} = <i>k</i>|${html(0)}|/${r1}² = ${kq(Math.abs(sources[0].q))} / (${num(first.r)})² = <b>${fmt(first.mag)} N/C</b>`);
    const zeroE = res.E === 0;
    if (n > 1) {
      add(numeric('Net field', 'What is the magnitude of the net electric field at P?', res.E, 'N/C', fmt,
        'Add the signed x and y components separately, then take √(Eₓ² + Eᵧ²).', 'E',
        [sum(res.parts.map(part => part.mag)), Math.abs(res.Ex), Math.abs(res.Ey)], true),
      '<i>E</i>', `<i>E<sub>x</sub></i> = ${terms(res.parts.map(p => p.Ex))} = ${fmt(res.Ex)} N/C<br>` +
        `<i>E<sub>y</sub></i> = ${terms(res.parts.map(p => p.Ey))} = ${fmt(res.Ey)} N/C<br>` +
        `<i>E</i> = √(<i>E<sub>x</sub></i>² + <i>E<sub>y</sub></i>²) = <b>${fmt(res.E)} N/C</b>`);
      if (!zeroE) add(angleQuestion('Net direction', 'Which way does the net field point at P?', res.theta,
        [res.theta + 180, 180 - res.theta, -res.theta],
        'Use tan⁻¹(|Eᵧ| / |Eₓ|), then place the angle in the quadrant set by the signs of Eₓ and Eᵧ.', 'theta'),
      'θ', `<i>E<sub>x</sub></i> = ${fmt(res.Ex)}, <i>E<sub>y</sub></i> = ${fmt(res.Ey)} N/C<br>` + angleWork(res.Ex, res.Ey, 'θ'), 'theta');
    }
    add(numeric('Force', 'What is the magnitude of the force on the test charge?', res.F, 'N', fmt,
      'Use |F| = |q₀|E.', 'F', [], true),
    '<i>F</i>', `<i>F</i> = |<i>q</i><sub>0</sub>|<i>E</i> = (${SI(Math.abs(q0))})(${fmt(res.E)}) = <b>${fmt(res.F)} N</b>`);
    if (!zeroE) {
      const tE = wholeDeg(res.theta), thetaF = angle(res.Fx, res.Fy), tF = wholeDeg(thetaF);
      add(angleQuestion('Force direction', 'Which way does the force on the test charge point?', thetaF,
        [thetaF + 180, thetaF + 90, thetaF - 90],
        'A positive test charge is pushed along E, a negative one opposite E.', 'thetaF'),
      'θ<sub>F</sub>', q0 > 0
        ? `<i>q</i><sub>0</sub> is positive, so <b>F</b> points along <b>E</b>:<br>θ<sub>F</sub> = θ = <b>${tF}°</b>`
        : `<i>q</i><sub>0</sub> is negative, so <b>F</b> points opposite <b>E</b>:<br>θ<sub>F</sub> = ${tE}° ${tE >= 180 ? '−' : '+'} 180° = <b>${tF}°</b>`,
      'thetaF');
    }
    add(numeric('Potential', 'What is the electric potential at P?', res.V, 'V', fmt,
      'Add the scalar contributions kq/r, keeping each source charge’s sign.', 'V'),
    '<i>V</i>', `<i>V</i> = Σ <i>kq</i>/<i>r</i> = ${terms(res.parts.map(p => p.V))} = <b>${fmt(res.V)} V</b>`);
    add(numeric('Energy', 'What is the electric potential energy of the test charge?', res.U, 'J', fmt,
      'Multiply the signed test charge by the total potential at P, U = q₀V.', 'U'),
    '<i>U</i>', `<i>U</i> = <i>q</i><sub>0</sub><i>V</i> = (${SI(q0)})(${fmt(res.V)}) = <b>${fmt(res.U)} J</b>`);
    return {
      story: `${givens} A test charge q₀ = ${signed(q0)} μC sits at P. Find the electric field, the force on q₀, the potential and the potential energy. Use k = 8.99 × 10⁹ N·m²/C².`,
      steps,
    };
  }

  const api = { K, solve, steps, problem, quizProblem, fmt, angle, X_MAX, Y_MAX };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  if (typeof document === 'undefined') return;

  // ---- page ----
  const $ = s => document.querySelector(s);
  const svg = $('#cSvg');
  const SC = 40, CX = 320, CY = 200;          // px per cm, origin
  const px = x => CX + x * SC, py = y => CY - y * SC;
  const st = Object.assign(starter(), { hide: false, shown: 0 });

  let exploration = null;
  let ask = null;                 // quiz: the direction step on screen, { focus, answered }
  const revealed = new Set();
  const visible = key => !exploration || revealed.has(key);

  const arrow = (x1, y1, x2, y2, cls) => {
    const a = Math.atan2(y2 - y1, x2 - x1), h = 10, w = 5.5;
    const bx = x2 - h * Math.cos(a), by = y2 - h * Math.sin(a);
    return `<g class="${cls}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}"/>` +
      `<path d="M${x2} ${y2}L${bx - w * Math.sin(a)} ${by + w * Math.cos(a)}L${bx + w * Math.sin(a)} ${by - w * Math.cos(a)}Z"/></g>`;
  };
  const txt = (x, y, s, cls = 'c-lbl') => `<text class="${cls}" x="${x}" y="${y}">${s}</text>`;
  const sgn = q => q > 0 ? '+' : q < 0 ? '−' : '';
  const cls = q => q > 0 ? 'p' : q < 0 ? 'm' : 'z';

  // text centered on (x, y)
  const ctxt = (x, y, s, cls = 'c-lbl') => `<text class="${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="central">${s}</text>`;

  function draw(res) {
    const n = st.sources.length;
    const X0 = px(st.P.x), Y0 = py(st.P.y);
    const sh = st.shape, sideLabels = [];
    let frame = [0, 0, 640, 400];
    if (exploration) {
      const spots = sh?.pts ?? st.sources;
      const xs = [X0 - 130, X0 + 130, ...spots.flatMap(s => [px(s.x) - 75, px(s.x) + 75])];
      const ys = [Y0 - 130, Y0 + 130, ...spots.flatMap(s => [py(s.y) - 55, py(s.y) + 55])];
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const w = Math.max(x1 - x0, (y1 - y0) * 1.6), h = w / 1.6;
      frame = [(x0 + x1 - w) / 2, (y0 + y1 - h) / 2, w, h];
    }
    svg.setAttribute('viewBox', frame.join(' '));

    let o = '', labels = '';
    const busy = [], labelBoxes = [];
    const block = (x1, y1, x2, y2) => {
      const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 10));
      for (let k = 0; k <= steps; k++) busy.push([x1 + (x2 - x1) * k / steps, y1 + (y2 - y1) * k / steps]);
    };
    const blob = (x, y, r) => { for (const R of [r, r + 8]) for (let k = 0; k < 8; k++) busy.push([x + R * Math.cos(k * Math.PI / 4), y + R * Math.sin(k * Math.PI / 4)]); busy.push([x, y]); };
    const around = (x, y, r) => [0, 45, 90, 135, 180, 225, 270, 315].map(t => [x + r * Math.cos(t * Math.PI / 180), y - r * Math.sin(t * Math.PI / 180)]);

    // Fit each label inside the view and keep its text clear of earlier labels.
    const place = (cands, s, c, w = 15) => {
      const [left, top, width, height] = frame;
      const h = 15;
      const toFrame = ([x, y]) => [Math.max(left + w, Math.min(left + width - w, x)),
        Math.max(top + h, Math.min(top + height - h, y))];
      const clearOfText = ([x, y]) => labelBoxes.every(b => Math.abs(x - b.x) >= w + b.w || Math.abs(y - b.y) >= h + b.h);
      const primary = cands.map(toFrame);
      let choices = primary.filter(clearOfText);
      // Search wider only when the preferred positions are occupied.
      for (const radius of [20, 40, 60, 80]) {
        if (choices.length) break;
        choices = primary.flatMap(([x, y]) => around(x, y, radius)).map(toFrame).filter(clearOfText);
      }
      const clearance = ([x, y]) => Math.min(...busy.map(([bx, by]) => Math.hypot((bx - x) / (w / 10 + 0.4), by - y)));
      const [x, y] = (choices.length ? choices : primary).reduce((best, p) => clearance(p) > clearance(best) ? p : best);
      labels += ctxt(x, y, s, c);
      labelBoxes.push({ x, y, w, h });
    };

    const distanceShown = k => visible('distance') && (k === 0 || visible('E'));
    if (!exploration) {
      for (let x = -8; x <= 8; x++) o += `<path class="${x ? 'c-grid' : 'c-axis'}" d="M${px(x)} 0V400"/>`;
      for (let y = -5; y <= 5; y++) o += `<path class="${y ? 'c-grid' : 'c-axis'}" d="M0 ${py(y)}H640"/>`;
      o += txt(626, CY - 6, 'x', 'c-ax it') + txt(CX + 6, 14, 'y', 'c-ax it') + txt(px(1) - 4, CY + 16, '1 cm', 'c-ax');
      block(0, CY, 640, CY); block(CX, 0, CX, 400);       // labels stay off the axes
      for (const dx of [0, 14, 28]) busy.push([px(1) + dx, CY + 12]);
    }
    // the shape: sides, right-angle marks, 60° arc, ticks on equal sides; length labels wait for place()
    if (sh) {
      const at = p => [px(p.x), py(p.y)];
      const mid = [sh.pts.reduce((a, p) => a + px(p.x), 0) / sh.pts.length, sh.pts.reduce((a, p) => a + py(p.y), 0) / sh.pts.length];
      const flat = sh.pts.every(p => p.y === sh.pts[0].y);
      sh.sides.forEach(([a, b], k) => {
        const p = sh.pts[a], q = sh.pts[b];
        const source = st.sources.indexOf(p.P ? q.src : q.P ? p.src : undefined);
        const highlight = source >= 0 && distanceShown(source);
        const [x1, y1] = at(p), [x2, y2] = at(q), L = Math.hypot(x2 - x1, y2 - y1);
        o += `<path class="c-side${highlight ? ' acc' : ''}" d="M${x1} ${y1}L${x2} ${y2}"/>`;
        block(x1, y1, x2, y2);
        const ux = (x2 - x1) / L, uy = (y2 - y1) / L, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        if (sh.equal) {
          o += `<path class="c-tick" d="M${(mx - uy * 7).toFixed(1)} ${(my + ux * 7).toFixed(1)}L${(mx + uy * 7).toFixed(1)} ${(my - ux * 7).toFixed(1)}"/>`;
          if (k && !highlight) return; // keep one given length plus highlighted distances
        }
        // outside the shape first (below a flat line), then inside
        let nx = -uy, ny = ux;
        if (flat ? ny < 0 : (mx - mid[0]) * nx + (my - mid[1]) * ny < 0) { nx = -nx; ny = -ny; }
        sideLabels.push([[[mx + nx * 20, my + ny * 20], [mx + nx * 30, my + ny * 30], [mx - nx * 20, my - ny * 20]],
          `${num(distance(p, q))} cm`, highlight ? 'c-lbl sm acc' : 'c-lbl sm', 30]);
      });
      const arms = c => sh.sides.filter(edge => edge.includes(c)).map(([a, b]) => {
        const [x, y] = at(sh.pts[c]), [qx, qy] = at(sh.pts[a === c ? b : a]);
        const d = Math.hypot(qx - x, qy - y);
        return [(qx - x) / d, (qy - y) / d];
      });
      for (const c of sh.right ?? []) {
        const [x, y] = at(sh.pts[c]);
        const [[ax, ay], [bx, by]] = arms(c).map(v => v.map(component => component * 16));
        o += `<path class="c-mark" d="M${x + ax} ${y + ay}l${bx} ${by}l${-ax} ${-ay}"/>`;
        block(x + ax, y + ay, x + ax + bx, y + ay + by);
        block(x + bx, y + by, x + ax + bx, y + ay + by);
      }
      if (sh.height) {
        const [[x1, y1], [x2, y2]] = sh.height.map(k => at(sh.pts[k]));
        o += `<path class="c-ref" d="M${x1} ${y1}L${x2} ${y2}"/>`;
        block(x1, y1, x2, y2);
        const ux = (x2 - x1) / 40, uy = (y2 - y1) / 40;   // 4 cm = 160 px, so this is 4 px along
        sideLabels.push([[[(x1 + x2) / 2 + uy * 5, (y1 + y2) / 2 - ux * 5], [(x1 + x2) / 2 - uy * 5, (y1 + y2) / 2 + ux * 5]], '4 cm', 'c-lbl sm', 30]);
      }
      if (sh.sixty !== undefined) {
        const c = sh.sixty, [x, y] = at(sh.pts[c]), R = 24;
        const ends = arms(c);
        // sweep flag: go the short way round from the first arm to the second
        const cross = ends[0][0] * ends[1][1] - ends[0][1] * ends[1][0];
        o += `<path class="c-mark" d="M${(x + ends[0][0] * R).toFixed(1)} ${(y + ends[0][1] * R).toFixed(1)}A${R} ${R} 0 0 ${cross > 0 ? 1 : 0} ${(x + ends[1][0] * R).toFixed(1)} ${(y + ends[1][1] * R).toFixed(1)}"/>`;
        const bx = ends[0][0] + ends[1][0], by = ends[0][1] + ends[1][1], bl = Math.hypot(bx, by);
        sideLabels.push([[[x + bx / bl * 44, y + by / bl * 44]], '60°', 'c-lbl sm', 17]);
      }
    }
    const distanceLines = st.sources.filter((s, k) => distanceShown(k) && !sideToP(sh, s));
    const equalRadii = (sh?.kind === 'center' || sh?.kind === 'hexagon') && distanceLines.length > 1;
    for (const s of distanceLines) {
      const x = px(s.x), y = py(s.y);
      o += `<path class="c-r" d="M${x} ${y}L${X0} ${Y0}"/>`;
      block(x, y, X0, Y0);
      if (equalRadii) {
        const l = Math.hypot(x - X0, y - Y0);
        const ux = (x - X0) / l, uy = (y - Y0) / l;
        // Double ticks distinguish equal radii from the square's equal sides.
        for (const f of [-3, 3]) {
          const mx = (x + X0) / 2 + ux * f, my = (y + Y0) / 2 + uy * f;
          o += `<path class="c-side acc" d="M${mx - uy * 5} ${my + ux * 5}L${mx + uy * 5} ${my - ux * 5}"/>`;
        }
      }
    }
    st.sources.forEach(s => blob(px(s.x), py(s.y), 16));
    blob(X0, Y0, 10);

    // arrows at P: each source's field (thin), net E (ink), F on q₀ (red)
    const big = Math.max(res.E, ...res.parts.map(p => p.mag)) || 1;
    const len = m => m === 0 ? 0 : Math.max(18, 110 * m / big);
    // shrink an arrow at angle t (deg) so its tip and label stay inside the 640 × 400 box
    const fit = (L, t) => {
      const c = Math.cos(t * Math.PI / 180), s = -Math.sin(t * Math.PI / 180), pad = 26;
      const room = Math.min(c > 1e-9 ? (640 - pad - X0) / c : c < -1e-9 ? (pad - X0) / c : Infinity,
        s > 1e-9 ? (400 - pad - Y0) / s : s < -1e-9 ? (pad - Y0) / s : Infinity);
      return Math.max(14, Math.min(L, room));
    };
    const tip = (L, t) => [X0 + L * Math.cos(t * Math.PI / 180), Y0 - L * Math.sin(t * Math.PI / 180)];
    const arrowLabels = [];
    const drawArrow = (L, t, c, s, lc) => {
      const [x, y] = tip(L, t);
      o += arrow(X0, Y0, x, y, c);
      block(X0, Y0, x, y);
      if (s) arrowLabels.push([L, t, s, lc]);
    };
    const partShown = k => n > 1 && (visible('E') || (k === 0 && (visible('direction') || visible('part'))));
    res.parts.forEach((p, k) => {
      if (!p.mag || !partShown(k)) return;
      const labelled = visible('E') || visible('part');
      drawArrow(fit(labelled ? len(p.mag) : 60, p.theta), p.theta, 'c-ei', labelled && `E<tspan class="c-sub" dy="4">${k + 1}</tspan>`, 'c-lbl it sm');
    });
    const netShown = n > 1 ? visible('theta') : visible('direction') || visible('E');
    if (netShown && res.E > 1e-9 * big) drawArrow(fit(len(res.E), res.theta), res.theta, 'c-e', 'E', 'c-lbl b');
    if (st.q0 && res.F && netShown && visible('thetaF')) drawArrow(fit(64, angle(res.Fx, res.Fy)), angle(res.Fx, res.Fy), 'c-f', 'F<tspan class="c-sub" dy="4">e</tspan>', 'c-lbl b acc');

    // quiz: measure θ from +x, counterclockwise
    let arcLabel = null;
    if (exploration && ask) {
      const R = 30, theta = { theta1: res.parts[0].theta, theta: res.theta, thetaF: angle(res.Fx, res.Fy) }[ask.focus];
      o += `<path class="c-ref" d="M${X0} ${Y0}h${R + 34}"/>`;
      block(X0, Y0, X0 + R + 34, Y0);
      const sweep = ask.answered ? theta : 55, e = sweep * Math.PI / 180;
      const ex = X0 + R * Math.cos(e), ey = Y0 - R * Math.sin(e);
      o += `<path class="c-arc" d="M${X0 + R} ${Y0}A${R} ${R} 0 ${sweep > 180 ? 1 : 0} 0 ${ex.toFixed(1)} ${ey.toFixed(1)}"/>`;
      for (let t = 0; t <= sweep; t += 15) busy.push([X0 + R * Math.cos(t * Math.PI / 180), Y0 - R * Math.sin(t * Math.PI / 180)]);
      if (!ask.answered) {
        const tx = -Math.sin(e), ty = -Math.cos(e);          // counterclockwise tangent on screen
        o += `<path class="c-arc-hd" d="M${(ex + 7 * tx).toFixed(1)} ${(ey + 7 * ty).toFixed(1)}L${(ex - 2 * tx + 4.5 * ty).toFixed(1)} ${(ey - 2 * ty - 4.5 * tx).toFixed(1)}` +
          `L${(ex - 2 * tx - 4.5 * ty).toFixed(1)} ${(ey - 2 * ty + 4.5 * tx).toFixed(1)}Z"/>`;
      }
      const m = sweep / 2 * Math.PI / 180, c = [X0 + (R + 22) * Math.cos(m), Y0 - (R + 22) * Math.sin(m)];
      arcLabel = [[c, [X0 + R + 22, Y0 - 16], [X0 + R + 22, Y0 + 16]], ask.answered ? `${wholeDeg(theta)}°` : 'θ ?'];
    }

    // labels, most constrained first
    if (arcLabel) place(arcLabel[0], arcLabel[1], 'c-lbl it st', 20);
    for (const args of sideLabels) place(...args);
    // One length is enough when the radius marks show that all three agree.
    for (const s of equalRadii ? distanceLines.slice(0, 1) : distanceLines) {
      const k = st.sources.indexOf(s);
      const x1 = px(s.x), y1 = py(s.y), cands = [];
      const ux = x1 - X0, uy = y1 - Y0, L = Math.hypot(ux, uy), nx = -uy / L * 22, ny = ux / L * 22;
      for (const f of [0.5, 0.35, 0.65]) cands.push([X0 + ux * f + nx, Y0 + uy * f + ny], [X0 + ux * f - nx, Y0 + uy * f - ny]);
      const measured = exploration || sh;
      place(cands, measured ? `${fmt(res.parts[k].d)} cm` : `r<tspan class="c-sub" dy="4">${n > 1 ? k + 1 : ''}</tspan>`,
        measured ? 'c-lbl sm acc' : 'c-lbl it acc', measured ? 34 : 12);
    }
    // test charge (or an empty point P)
    o += `<g class="c-pt">` + (st.q0
      ? `<circle class="c-q ${cls(st.q0)}" cx="${X0}" cy="${Y0}" r="10"/><text class="c-qs sm" x="${X0}" y="${Y0 + 5}">${sgn(st.q0)}</text>`
      : `<circle class="c-p0" cx="${X0}" cy="${Y0}" r="7"/>`) + `</g>`;
    place(around(X0, Y0, 30), st.q0 && !exploration ? `q<tspan class="c-sub" dy="4">0</tspan>` : 'P', 'c-lbl it');
    st.sources.forEach((s, k) => {
      const name = `q<tspan class="c-sub" dy="4">${n > 1 ? k + 1 : ''}</tspan>`;
      if (exploration) place(around(px(s.x), py(s.y), 34), name, 'c-lbl it');
      else {
        const charge = num(Math.abs(s.q));
        const anchors = around(px(s.x), py(s.y), 38).map(([x, y]) => [x + (x - px(s.x)) * 0.6, y]);
        place(anchors, `${name}<tspan dy="-4"> = ${sgn(s.q)}${charge} μC</tspan>`, 'c-lbl it', 50 + charge.length * 7);
      }
    });
    for (const [L, t, s, c] of arrowLabels) {
      const a = t * Math.PI / 180;
      const dx = Math.sin(a), dy = Math.cos(a);
      const [x, y] = tip(L + 14, t), [mx, my] = tip(L * 0.6, t);
      place([[x, y], [x + 18 * dx, y + 18 * dy], [x - 18 * dx, y - 18 * dy],
        [mx + 24 * dx, my + 24 * dy], [mx - 24 * dx, my - 24 * dy],
        [x + 34 * dx, y + 34 * dy], [x - 34 * dx, y - 34 * dy], tip(L + 44, t)], s, c);
    }
    // charges go on top of lines, labels on top of everything
    o += st.sources.map((s, k) => `<g class="c-src" data-k="${k}"><circle class="c-q ${cls(s.q)}" cx="${px(s.x)}" cy="${py(s.y)}" r="16"/>` +
      `<text class="c-qs" x="${px(s.x)}" y="${py(s.y) + 6}">${sgn(s.q)}</text></g>`).join('');
    svg.innerHTML = o + labels;
    // Describe the positions shown by the diagram without giving away a computed distance.
    const positions = res.parts.map(({ dx, dy }, k) => {
      const h = dx > 0 ? 'left of' : dx < 0 ? 'right of' : '';
      const v = dy > 0 ? 'below' : dy < 0 ? 'above' : '';
      return `${n > 1 ? ['q₁', 'q₂', 'q₃'][k] : 'q'} is ${[v, h].filter(Boolean).join(' and ')} P.`;
    });
    svg.setAttribute('aria-label', `Point charges and the test charge at P. ${positions.join(' ')}`);
  }

  // quiz: each readout stays "?" until its step is answered
  function readouts(res) {
    const unit = (key, v, u) => visible(key) ? `<span>${v}</span> <small>${u}</small>` : '<span class="lock">?</span>';
    // zero magnitude, once shown, has no direction; otherwise θ waits for its own step
    const th = (key, v, t, mag) => !v && visible(mag) ? '' : !visible(key) ? 'θ ?' : 'θ = ' + deg(t);
    const n = st.sources.length;
    $('#roE').innerHTML = `<span class="k"><i>E</i> at P</span><span class="v">${unit('E', fmt(res.E), 'N/C')}</span><span class="th">${th(n > 1 ? 'theta' : 'direction', res.E, res.theta, 'E')}</span>`;
    $('#roF').innerHTML = `<span class="k"><i>F</i><sub>e</sub> on <i>q</i><sub>0</sub></span><span class="v">${unit('F', fmt(res.F), 'N')}</span><span class="th">${th('thetaF', res.F, angle(res.Fx, res.Fy), 'F')}</span>`;
    $('#roV').innerHTML = `<span class="k"><i>V</i> at P</span><span class="v">${unit('V', fmt(res.V), 'V')}</span>`;
    $('#roU').innerHTML = `<span class="k"><i>U</i> = <i>q</i><sub>0</sub><i>V</i></span><span class="v">${unit('U', fmt(res.U), 'J')}</span>`;
  }

  const coord = p => `(${num(p.x)}, ${num(p.y)})`;
  function render() {
    const res = solve(st.sources, st.P, st.q0);
    draw(res);
    // config: charge inputs
    const n = st.sources.length;
    const box = $('#cQs');
    if (box.childElementCount !== n + 1) {
      box.innerHTML = st.sources.map((s, k) =>
        `<label><span><i>q</i><sub>${n > 1 ? k + 1 : ''}</sub></span><input type="number" step="0.5" min="-20" max="20" data-k="${k}"></label>`).join('') +
        `<label title="Test charge at P"><span><i>q</i><sub>0</sub></span><input type="number" step="0.5" min="-20" max="20" data-k="0q"></label>`;
    }
    box.querySelectorAll('input').forEach(inp => {
      const v = inp.dataset.k === '0q' ? st.q0 : st.sources[+inp.dataset.k].q;
      if (document.activeElement !== inp) inp.value = v;
    });
    document.querySelectorAll('#cN button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.n === n)));
    document.querySelectorAll('#cShape button').forEach(b => b.setAttribute('aria-pressed', String(!!st.shape && st.shape.kind === b.dataset.shape)));
    // readouts
    readouts(res);
    $('#cWhere').innerHTML = st.sources.map((s, k) => `<span><i>q</i><sub>${n > 1 ? k + 1 : ''}</sub> ${coord(s)}</span>`).join('') +
      `<span>P ${coord(st.P)}</span><span class="u">cm</span>`;
    // steps
    $('#cSteps').innerHTML = steps(st.sources, st.P, st.q0, res).map(([k, v], m) => {
      const hidden = st.hide && m >= st.shown;
      return `<li class="${hidden ? 'hid' : ''}"${hidden ? ` tabindex="0" role="button" aria-label="Reveal step ${m + 1}" title="Reveal"` : ''} data-n="${m}">` +
        `<span class="sk">${k}</span><span class="sv">${v}</span></li>`;
    }).join('');
    $('#cHide').setAttribute('aria-pressed', String(st.hide));
  }

  const taken = (x, y, skip) => (skip !== 'P' && st.P.x === x && st.P.y === y) ||
    st.sources.some((s, k) => k !== skip && s.x === x && s.y === y);

  $('#cNew').addEventListener('click', () => { Object.assign(st, problem(), { shown: 0 }); render(); });
  $('#cShape').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    Object.assign(st, problem(Math.random, b.dataset.shape), { shown: 0 }); render();
  });
  $('#cHide').addEventListener('click', () => { st.hide = !st.hide; st.shown = 0; render(); });
  $('#cN').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const want = +b.dataset.n;
    if (want !== st.sources.length) st.shape = null;
    while (st.sources.length > want) st.sources.pop();
    for (const [x, y] of [[-4, 0], [4, 0], [0, -3], [-4, -3], [4, 3], [-6, 2], [6, -2]]) {
      if (st.sources.length >= want) break;
      if (!taken(x, y)) st.sources.push({ x, y, q: st.sources.length % 2 ? -3 : 3 });
    }
    st.shown = 0; render();
  });
  $('#cQs').addEventListener('input', e => {
    const inp = e.target.closest('input'); if (!inp || inp.value === '' || !isFinite(+inp.value)) return;
    const v = Math.max(-20, Math.min(20, +inp.value));
    if (inp.dataset.k === '0q') st.q0 = v; else st.sources[+inp.dataset.k].q = v;
    render();
  });
  $('#cQs').addEventListener('change', render);   // tidy the box after an empty or bad entry
  const reveal = li => { if (li && li.classList.contains('hid')) { st.shown = Math.max(st.shown, +li.dataset.n + 1); render(); } };
  $('#cSteps').addEventListener('click', e => reveal(e.target.closest('li')));
  $('#cSteps').addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(e.target.closest('li')); const nx = $('#cSteps li.hid'); if (nx) nx.focus(); }
  });

  // drag a charge or P; tap empty grid to move P there. Everything snaps to 1 cm.
  let drag = null;
  const toCm = e => {
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    return { fx: (p.x - CX) / SC, fy: (CY - p.y) / SC };
  };
  const moveTo = (who, e) => {
    const { fx, fy } = toCm(e);
    const x = Math.max(-X_MAX, Math.min(X_MAX, Math.round(fx))), y = Math.max(-Y_MAX, Math.min(Y_MAX, Math.round(fy)));
    if (taken(x, y, who)) return;                     // never stack two charges (r = 0)
    const obj = who === 'P' ? st.P : st.sources[who];
    if (obj.x === x && obj.y === y) return;
    obj.x = x; obj.y = y; st.shape = null; render();
  };
  svg.addEventListener('pointerdown', e => {
    if (exploration) return;
    const { fx, fy } = toCm(e);
    const near = (o, r) => Math.hypot(o.x - fx, o.y - fy) < r;
    const k = st.sources.findIndex(s => near(s, 0.55));
    drag = k >= 0 ? k : 'P';
    svg.setPointerCapture(e.pointerId);
    if (drag === 'P' && !near(st.P, 0.55)) moveTo('P', e);
  });
  svg.addEventListener('pointermove', e => { if (drag !== null && !exploration) moveTo(drag, e); });
  svg.addEventListener('pointerup', () => { drag = null; });
  svg.addEventListener('pointercancel', () => { drag = null; });

  const quiz = window.SimQuiz;
  quiz.mount({
    start() { exploration = { ...st }; drag = null; },
    create() {
      const setup = problem();
      Object.assign(st, setup);
      revealed.clear();
      render();
      return quizProblem(setup, quiz);
    },
    reveal(key) { revealed.add(key); const res = solve(st.sources, st.P, st.q0); draw(res); readouts(res); },
    onStep(step, answered) {
      ask = step?.focus ? { focus: step.focus, answered } : null;
      draw(solve(st.sources, st.P, st.q0));
    },
    end() {
      Object.assign(st, exploration);
      exploration = null;
      ask = null;
      render();
    },
  });
  render();
})();
