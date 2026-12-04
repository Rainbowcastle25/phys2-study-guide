// node tests/charges.test.js : point charge sim matches Coulomb's law and superposition.
const assert = require('assert');
const C = require('../js/charges.js');
const quiz = require('../js/sim-quiz.js');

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

// Seeded random problems exercise the generated geometry and the same quiz builder used in the page.
let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const layouts = {
  line: /lie on a line/,
  right: /right triangle/,
  equi: /equilateral triangle/,
  square: /P is the fourth corner/,
  center: /P is the center of the square/,
  rect: /rectangle/,
  hexagon: /P is the center of the hexagon/,
  parallelogram: /parallelogram\. Its base is \d cm, its slanted sides are 5 cm and its height is 4 cm/,
};
const seen = new Set(), counts = new Set();
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
for (let t = 0; t < 3000; t++) {
  const setup = C.problem(rand);
  const { sources, P, q0, shape } = setup;
  seen.add(shape.kind);
  counts.add(sources.length);
  const spots = new Set([P, ...sources].map(p => `${p.x},${p.y}`));
  assert.strictEqual(spots.size, sources.length + 1, 'no two charges share a spot');
  assert(q0 !== 0, 'nonzero q0');
  for (const s of sources) {
    assert(s.q !== 0, 'nonzero source charge');
    assert.strictEqual(shape.pts.filter(p => p.src === s && distance(s, p) === 0).length, 1, 'source at a vertex');
  }
  assert.strictEqual(shape.pts.filter(p => p.P && distance(P, p) === 0).length, 1, 'P belongs to the shape');
  for (const p of shape.pts) assert(Math.abs(p.x) <= C.X_MAX && Math.abs(p.y) <= C.Y_MAX, 'shape in bounds');
  const lengths = shape.sides.map(([a, b]) => distance(shape.pts[a], shape.pts[b]));
  if (shape.equal) lengths.forEach(len => close(len, lengths[0], 'equal sides'));
  if (shape.kind === 'right') {
    const [a, b, c] = lengths.slice().sort((a, b) => a - b);
    close(b / a, 4 / 3, 'right triangle leg ratio');
    close(c / a, 5 / 3, 'right triangle hypotenuse');
  }
  if (shape.kind === 'rect') {
    const [a, b, c, d] = lengths;
    close(a / b, 4 / 3, 'rectangle aspect ratio');
    close(a, c, 'opposite sides');
    close(b, d, 'opposite sides');
  }
  for (const k of shape.right ?? []) {
    const [a, b] = shape.sides.filter(edge => edge.includes(k)).map(edge => edge.find(v => v !== k));
    const [u, v, o] = [shape.pts[a], shape.pts[b], shape.pts[k]];
    assert.strictEqual((u.x - o.x) * (v.x - o.x) + (u.y - o.y) * (v.y - o.y) + 0, 0, 'right angle');
  }
  if (shape.kind === 'parallelogram') {
    const [a, b, c, d] = lengths;
    close(a, c, 'opposite sides');
    close(b, d, 'opposite sides');
    close(b, 5, 'slanted side');
    const [top, foot] = shape.height.map(k => shape.pts[k]);
    close(distance(top, foot), 4, 'height');
    const [p0, p1] = shape.pts;
    close((top.x - foot.x) * (p1.x - p0.x) + (top.y - foot.y) * (p1.y - p0.y), 0, 'height is perpendicular to the base');
  }
  if (shape.kind === 'hexagon') assert.strictEqual(shape.sides.length, 6, 'six sides');
  if (shape.kind === 'center' || shape.kind === 'equi' || shape.kind === 'hexagon') {
    const radius = shape.kind === 'center' ? lengths[0] / Math.sqrt(2) : lengths[0];
    sources.forEach(s => close(distance(s, P), radius, 'symmetric distances from P'));
  }
  if (shape.kind === 'line') assert(sources.every(s => s.y === P.y) || sources.every(s => s.x === P.x), 'collinear');

  const r = C.solve(sources, P, q0);
  for (const v of [r.E, r.F, r.V, r.U, r.Usys, r.theta]) assert(Number.isFinite(v), 'finite');
  // solve() snaps a cancelled sum to 0, so compare against the size of the parts
  const scale = Math.max(...r.parts.map(p => Math.abs(p.Ex)));
  assert(Math.abs(r.Ex - r.parts.reduce((a, p) => a + p.Ex, 0)) <= 1e-9 * scale, 'Ex sum');
  const st = C.steps(sources, P, q0, r);
  assert(st.length >= 6, 'steps');
  for (const [a, b] of st) assert(a && b && !/undefined|NaN|Infinity/.test(a + b), 'step text: ' + b);

  const { story, steps } = C.quizProblem(setup, quiz);
  assert.match(story, layouts[shape.kind]);
  assert.strictEqual(steps[0].answer, `${C.fmt(r.parts[0].d)} cm`);
  assert.strictEqual(steps[1].answer, `${Math.round(r.parts[0].theta) % 360}°`);
  if (shape.kind === 'square' || shape.kind === 'rect') assert.match(steps[0].work, /√/);
  if (shape.kind === 'center') assert.match(steps[0].work, /half the side length/);
  if (shape.kind === 'hexagon') assert.match(steps[0].work, /six equilateral triangles/);
  if (shape.kind === 'parallelogram' && !/side of the shape/.test(steps[0].work)) assert.match(steps[0].work, /leans √\(5² − 4²\) = 3 cm/);
}
assert.deepStrictEqual(seen, new Set(Object.keys(layouts)), 'random problems reach every layout');
assert.deepStrictEqual(counts, new Set([1, 2, 3]), 'one to three sources');
for (const kind of Object.keys(layouts)) assert.strictEqual(C.problem(rand, kind).shape.kind, kind, 'chosen shape');

console.log('charges: ok');
