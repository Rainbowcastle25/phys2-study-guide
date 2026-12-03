// node tests/flux.test.js : flux sim matches Φ = FA cos φ and Gauss's laws, and every quiz step is well formed.
const assert = require('assert');
const X = require('../js/flux.js');

const close = (a, b, tag, tol = 1e-9) => assert(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${tag}: ${a} vs ${b}`);
const base = { field: 'B', shape: 'rect', src: false, F: 0.4, a: 20, b: 30, phi: 0, q: 0, m: 0, off: 0, phrase: 'normal' };

// flat surfaces: textbook values
close(X.solve({ ...base, phi: 60 }).flux, 0.4 * 0.06 * 0.5, 'rect 60°');
close(X.solve({ ...base, shape: 'disk', a: 10, phi: 0 }).flux, 0.4 * Math.PI * 0.01, 'disk face-on');
assert.strictEqual(X.solve({ ...base, phi: 90 }).flux, 0, 'edge-on is exactly 0');
assert(X.solve({ ...base, phi: 120 }).flux < 0, 'flipped surface: negative flux');
close(X.solve({ ...base, field: 'E', F: 500, a: 10, b: 10, phi: 0 }).flux, 5, 'E 500 N/C through 10 cm square');

// closed cube in a uniform field: net 0 at every angle
for (const field of ['E', 'B']) for (let phi = 0; phi <= 180; phi += 5) {
  const r = X.solve({ ...base, field, shape: 'box', a: 10, phi });
  assert.strictEqual(r.faces.length, 6);
  assert(Math.abs(r.faces.reduce((a, b) => a + b, 0)) < 1e-15, `${field} cube φ=${phi} net 0`);
}

// charge in a cube: solid angles add to 4π, net q/ε0 anywhere inside, q/6ε0 per face at the center
for (const off of [0, 0.1, -0.2, 0.3]) for (const s of [5, 10, 20]) {
  const r = X.solve({ ...base, field: 'E', shape: 'box', src: true, a: s, q: 3, off });
  close(r.faces.reduce((a, b) => a + b, 0), 3e-9 / X.EPS0, `charge off=${off} s=${s} net`, 1e-9);
  if (off === 0) for (const f of r.faces) close(f, 3e-9 / X.EPS0 / 6, 'face = q/6ε0', 1e-9);
  else assert(r.faces[0] > r.faces[1] === off > 0, 'nearer face gets more flux');
}
// magnet in a cube: faces don't cancel one by one but the total is 0; N face is positive
for (const off of [0, 0.15, -0.3]) for (const m of [0.5, 5]) {
  const r = X.solve({ ...base, shape: 'box', src: true, a: 10, m, off });
  const big = Math.max(...r.faces.map(Math.abs));
  assert(Math.abs(r.faces.reduce((a, b) => a + b, 0)) < 2e-3 * big, `magnet off=${off} net ≈ 0`);
  assert(r.faces[0] > 0 && r.faces[1] < 0, 'N face out, S face in');
  assert.strictEqual(r.net, 0);
}

// steps and quiz: every question has four distinct options and one right answer, no broken text
let seed = 11; const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const ORDER = {
  flat: ['normal', 'angle', 'area', 'formula', 'unit', 'value', 'graph'],
  box: ['dirn', 'out', 'outv', 'in', 'side', 'net', 'law'],
  E: ['law', 'net', 'netv', 'size', 'face', 'facev', 'off'],
  B: ['law', 'why', 'net', 'nface', 'sides', 'cut']
};
const bad = /undefined|NaN|Infinity|\[object/;
for (const field of ['E', 'B']) for (const shape of ['rect', 'disk', 'box']) for (const src of shape === 'box' ? [false, true] : [false]) {
  for (let n = 0; n < 400; n++) {
    const p = X.randomProblem(field, shape, src, rng), res = X.solve(p);
    assert.strictEqual(p.src, src);
    if (shape !== 'box') assert(p.phi > 0 && p.phi < 180 && p.phi !== 90, 'quiz angle never 0, 90 or 180');
    const kind = shape !== 'box' ? 'flat' : !src ? 'box' : field;
    const qs = X.quiz(p, rng);
    assert.deepStrictEqual(qs.map(x => x.id), ORDER[kind], `${field} ${shape} ${src} order`);
    for (const x of qs) {
      assert.strictEqual(x.opts.length, 4, `${kind} ${x.id} four options`);
      assert.strictEqual(x.opts.filter(o => o.ok).length, 1, `${kind} ${x.id} one right answer`);
      assert.strictEqual(new Set(x.opts.map(o => o.h)).size, 4, `${kind} ${x.id} distinct: ${JSON.stringify(p)} ${x.opts.map(o => o.h)}`);
      for (const t of [x.ask, x.ans, x.why, x.label, ...x.opts.map(o => o.h)]) assert(t && !bad.test(t), `${kind} ${x.id} text`);
    }
    // the right numbers are the solver's numbers
    const right = id => qs.find(x => x.id === id).opts.find(o => o.ok).h;
    if (kind === 'flat') {
      assert.strictEqual(right('angle'), `φ = ${p.phi}°`);
      assert(right('value').startsWith(X.fmt(res.flux) + ' '), 'flat value');
      assert(right('area').startsWith(X.fmt(res.A) + ' '), 'area value');
    }
    if (kind === 'box') assert(right('outv').startsWith(X.fmt(res.faces[0]) + ' '), 'exit face value');
    if (kind === 'E') {
      assert(right('netv').startsWith(X.fmt(res.net) + ' '), 'net value');
      assert(right('facev').startsWith(X.fmt(res.net / 6) + ' '), 'face value');
    }
    if (kind === 'B') assert.strictEqual(right('net'), '0 Wb');
    assert(!bad.test(X.problem(p)), 'problem text');
    for (const [k, v] of X.steps(p, res)) assert(k && v && !bad.test(k + v), `${kind} step text`);
  }
}
// sim mode reaches angles the quiz never asks about; steps still render
for (const phi of [0, 90, 180]) for (const shape of ['rect', 'disk', 'box']) {
  const p = { ...base, shape, phi };
  for (const [k, v] of X.steps(p, X.solve(p))) assert(!bad.test(k + v), 'edge angle steps');
}
console.log('flux: ok');
