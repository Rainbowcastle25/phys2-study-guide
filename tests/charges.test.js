// node tests/charges.test.js : point charge sim matches Coulomb's law and superposition.
const assert = require('assert');
const C = require('../js/charges.js');

const close = (a, b, tag) => assert(Math.abs(a - b) <= 1e-9 * Math.max(1e-30, Math.abs(b)) || Math.abs(a - b) < 1e-20, `${tag}: ${a} vs ${b}`);
const k = 8.99e9;

// one +3 μC charge, P 3-4-5 away: E = kq/r², points away, F = q0E, V = kq/r, U = q0V
{
  const r = C.solve([{ x: 0, y: 0, q: 3 }], { x: 3, y: 4 }, 2);
  close(r.E, k * 3e-6 / 0.05 ** 2, 'E');
  close(r.theta, Math.atan2(4, 3) * 180 / Math.PI, 'E away from +');
  close(r.F, 2e-6 * r.E, 'F = q0 E');
  close(r.V, k * 3e-6 / 0.05, 'V');
  close(r.U, 2e-6 * r.V, 'U = q0 V');
  close(r.U, k * 3e-6 * 2e-6 / 0.05, 'U = kq q0 / r');
}
// negative source: field points toward it; negative q0: F opposite E
{
  const r = C.solve([{ x: 0, y: 0, q: -2 }], { x: 2, y: 0 }, -1);
  close(r.theta, 180, 'E toward −');
  close(C.angle(r.Fx, r.Fy), 0, 'F opposite E for −q0');
  assert(r.V < 0 && r.U > 0, 'V < 0, U > 0 for two negatives');
}
// equal + charges, P at the midpoint: E cancels, V doubles
{
  const r = C.solve([{ x: -3, y: 0, q: 4 }, { x: 3, y: 0, q: 4 }], { x: 0, y: 0 }, 1);
  assert(r.E < 1e-9 * k * 4e-6 / 0.03 ** 2, 'E cancels at midpoint');
  close(r.V, 2 * k * 4e-6 / 0.03, 'V adds');
}
// dipole, P on the bisector: V = 0, E points from + toward − (−x here)
{
  const r = C.solve([{ x: -3, y: 0, q: 4 }, { x: 3, y: 0, q: -4 }], { x: 0, y: 4 }, 2);
  assert(Math.abs(r.V) < 1e-6, 'dipole V = 0 on bisector');
  close(r.theta, 0, 'dipole E points + → −');
  close(r.E, 2 * k * 4e-6 / 0.05 ** 2 * 3 / 5, 'dipole E magnitude');
  // three pairs: q1q2, q1q0, q2q0
  close(r.Usys, k * (4e-6 * -4e-6 / 0.06 + 4e-6 * 2e-6 / 0.05 + -4e-6 * 2e-6 / 0.05), 'U of the arrangement');
}

// cancellation that leaves round-off (0.5 μC at 1 cm, 12.5 μC at 5 cm) reads as exactly zero everywhere
{
  const src = [{ x: -1, y: 0, q: 0.5 }, { x: 5, y: 0, q: 12.5 }];
  const r = C.solve(src, { x: 0, y: 0 }, 1);
  assert.strictEqual(r.E, 0, 'E snaps to 0'); assert.strictEqual(r.F, 0, 'F = 0 too');
  assert(/the fields cancel/.test(C.steps(src, { x: 0, y: 0 }, 1, r).map(x => x[1]).join()), 'cancel text');
}
// a zero source charge has no field direction
{
  const src = [{ x: 0, y: 0, q: 0 }, { x: 2, y: 0, q: 3 }];
  const r = C.solve(src, { x: 0, y: 3 }, 1);
  assert(/no charge, no field/.test(C.steps(src, { x: 0, y: 3 }, 1, r)[1][1]), 'zero-charge step');
}

// random problems: valid layouts, finite numbers, steps render
let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let t = 0; t < 3000; t++) {
  const { sources, P, q0 } = C.problem(rand);
  assert(sources.length >= 1 && sources.length <= 3, 'count');
  const spots = new Set([`${P.x},${P.y}`]);
  for (const s of sources) {
    assert(Math.abs(s.x) <= C.X_MAX && Math.abs(s.y) <= C.Y_MAX, 'in bounds');
    spots.add(`${s.x},${s.y}`);
    assert(s.q !== 0, 'nonzero q');
  }
  assert.strictEqual(spots.size, sources.length + 1, 'no two charges share a spot');
  assert(q0 !== 0, 'nonzero q0');
  const r = C.solve(sources, P, q0);
  for (const v of [r.E, r.F, r.V, r.U, r.Usys, r.theta]) assert(isFinite(v), 'finite');
  // superposition: components add up to the net field
  close(r.Ex, r.parts.reduce((a, p) => a + p.Ex, 0), 'Ex sum');
  const st = C.steps(sources, P, q0, r);
  assert(st.length >= 6, 'steps');
  for (const [a, b] of st) assert(a && b && !/undefined|NaN|Infinity/.test(a + b), 'step text: ' + b);
}
console.log('charges: ok');
