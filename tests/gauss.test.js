// node tests/gauss.test.js : Gauss sim fields match the textbook results and the setup steps render.
const assert = require('assert');
const G = require('../js/gauss.js');

const close = (a, b, tag) => assert(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${tag}: ${a} vs ${b}`);
const k = 8.9875e9, e0 = 8.854e-12;

// point charge: 4 nC at 10 cm → kq/r² ≈ 3596 N/C
assert(Math.abs(G.solve('point', 4, 10, 10).E - 3596) < 2, 'point charge value');
// infinite sheet and conductor: σ/2ε0 and σ/ε0
close(G.solve('sheet', 3, 10, 5).E, 3e-9 / (2 * e0), 'sheet');
close(G.solve('cond', 3, 10, 5).E, 3e-9 / e0, 'conductor');
// shell: zero inside
assert.strictEqual(G.solve('shell', 5, 10, 6).E, 0, 'shell inside');

for (const key of Object.keys(G.MODELS)) {
  for (const q of [-6, 2, 5]) for (const R of G.R_POOL) {
    for (let r = 2; r <= 30; r += 0.5) {
      const s = G.solve(key, q, R, r);
      assert(isFinite(s.E), key + ' finite');
      // Gauss: flux through the surface equals Q_enc/ε0
      const rm = r / 100;
      const area = { sphere: 4 * Math.PI * rm * rm, cyl: 2 * Math.PI * rm, pill: 2, pillc: 1 }[G.MODELS[key].surf];
      close(s.E * area, s.enc / G.EPS0, `${key} q=${q} R=${R} r=${r} flux`);
      // sign: field points out for + and in for −
      if (s.E !== 0) assert.strictEqual(Math.sign(s.E), Math.sign(q), key + ' sign');
      const steps = G.steps(key, s);
      assert.strictEqual(steps.length, 6, key + ' six steps');
      for (const [a, b] of steps) assert(a && b && !/undefined|NaN/.test(a + b), `${key} step text`);
    }
    // ball and rod are continuous at r = R
    if (key === 'ball' || key === 'rod') {
      const a = G.solve(key, q, R, R - 1e-9).E, b = G.solve(key, q, R, R).E;
      assert(Math.abs(a - b) < 1e-6 * Math.abs(b), key + ' continuous at R');
    }
  }
}
// outside a sphere it looks like a point charge
close(G.solve('ball', 4, 10, 20).E, G.solve('point', 4, 10, 20).E, 'ball outside = point');
close(G.solve('rod', 4, 10, 20).E, G.solve('line', 4, 10, 20).E, 'rod outside = line');
assert(Math.abs(G.K - k) / k < 1e-3, 'k');

// quiz mode: every question has exactly one right answer among distinct options,
// the direction and value match solve(), and the problem text is filled in
let seed = 7; const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const key of Object.keys(G.MODELS)) {
  for (const q of [-6, 2, 5]) for (const R of G.R_POOL) for (let r = 2; r <= 30; r++) {
    if ((key === 'shell' || key === 'tube' || G.MODELS[key].hard) && r === R) continue;
    const qs = G.quiz(key, q, R, r, rng), s = G.solve(key, q, R, r);
    const ids = qs.map(x => x.id);
    assert.deepStrictEqual(ids, ['sym', 'surf', 'flux', ...(G.MODELS[key].hard ? ['int'] : []), 'enc', 'dir', 'Ef', 'Ev', 'graph'], `${key} order`);
    for (const x of qs) {
      assert.strictEqual(x.opts.length, 4, `${key} ${x.id} four options`);
      assert.strictEqual(x.opts.filter(o => o.ok).length, 1, `${key} ${x.id} one right answer`);
      assert.strictEqual(new Set(x.opts.map(o => o.h)).size, 4, `${key} q=${q} R=${R} r=${r} ${x.id} distinct`);
      for (const t of [x.ask, x.ans, x.why, ...x.opts.map(o => o.h)]) assert(t && !/undefined|NaN/.test(t), `${key} ${x.id} text`);
    }
    const dir = qs.find(x => x.id === 'dir').opts.find(o => o.ok).h;
    assert(s.E === 0 ? /= 0/.test(dir) : s.E > 0 ? /outward/.test(dir) : /inward/.test(dir), `${key} direction`);
    assert(qs.find(x => x.id === 'Ev').opts.find(o => o.ok).h.startsWith(G.fmt(Math.abs(s.E)) + ' '), `${key} value`);
    assert(!/undefined|NaN/.test(G.problem(key, q, R, r)), `${key} problem text`);
  }
}
// hard mode: Q_enc is the integral of ρ dV (checked numerically), and the right E formula matches solve()
for (const key of G.HARD_KEYS) {
  const m = G.MODELS[key], cylinder = m.surf === 'cyl';
  for (const R of G.R_POOL) for (const r of [2, 5, 9, 14, 22, 30]) {
    const q = 3, Rm = R / 100, rm = r / 100, rho0 = q * m.scale, top = Math.min(rm, Rm), n = 4000;
    const rho = x => key === 'sd' ? rho0 * (1 - x / Rm) : key === 'sa' ? rho0 / x : rho0 * x / Rm;
    let enc = 0;
    for (let j = 0; j < n; j++) { const x = (j + 0.5) * top / n; enc += rho(x) * (cylinder ? 2 * Math.PI * x : 4 * Math.PI * x * x) * top / n; }
    const s = G.solve(key, q, R, r);
    assert(Math.abs(s.enc - enc) < 1e-5 * Math.abs(enc), `${key} R=${R} r=${r} integral ${s.enc} vs ${enc}`);
    const f = G.HARD[key].E(s.inside)[0][1];
    close(f(rho0, Rm, rm), s.E, `${key} R=${R} r=${r} E formula`);
  }
}
for (const key of G.HARD_KEYS) for (let n = 0; n < 200; n++) {
  const p = G.randomProblem('sphere', 'ins', rng, key);
  assert.strictEqual(p.key, key); assert(p.r !== p.R && p.r >= 2 && p.r <= 30, 'hard random r');
}
for (const shape of Object.keys(G.SHAPES)) for (const mat of ['ins', 'cond']) for (let n = 0; n < 200; n++) {
  const p = G.randomProblem(shape, mat, rng);
  assert(p.r >= 2 && p.r <= 30 && Number.isInteger(p.r), 'random r in range');
  if (G.MODELS[p.key].hasR) assert(p.r !== p.R, 'r never on the surface');
}
console.log('gauss: ok');
