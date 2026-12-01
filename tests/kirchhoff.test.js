// node tests/kirchhoff.test.js : random circuits must be solvable and satisfy both Kirchhoff rules.
const assert = require('assert');
const K = require('../js/kirchhoff.js');

const LOOPS = { single: 1, twoLoop: 3, oneSource: 3, parallel: 6, ladder: 6, bridge: 7 };
const val = (c, t) => { const a = K.algebra(c, t); return a ? a.f.reduce((p, q) => p * K.value(q), a.c) : 0; };
let n = 0, withCap = 0, nonCurrent = 0;

for (const key of Object.keys(K.TEMPLATES)) {
  for (const opts of [{}, { mixed: true }, { caps: true }, { caps: true, mixed: true }]) {
    let balanced = 0;
    for (let t = 0; t < 600; t++) {
      const c = K.build(key, opts);
      const tag = `${key} ${JSON.stringify(opts)}`;
      // as many unknowns as independent equations
      assert.strictEqual(c.unknowns.length, c.eqs.length, tag + ' square system');
      assert.strictEqual(c.loops.length, c.branches.length - c.nodes.length + 1, tag + ' loop count');
      assert.strictEqual(c.all.length, LOOPS[key], tag + ' total loops');
      // a resistor and the current through it are never both unknown
      for (const br of c.branches) for (const e of br.els)
        if (e.k === 'R' && e.q.unknown) assert(!br.q.unknown && !br.cap, tag + ' R and its I both unknown');
      // given currents and charges are shown positive
      for (const q of c.qs) if (!q.unknown && (q.kind === 'I' || q.kind === 'Q')) assert(q.shown >= 0, tag + ' given ' + q.name + ' negative');
      // the answers match the real circuit
      // solving from the displayed givens lands within 0.5% of each shown answer (well inside the 2% marking)
      for (const q of c.unknowns) {
        assert.strictEqual(q.ans, q.truth, tag + ' answer is the true value');
        const tol = Math.abs(q.ans) < 1e-6 ? 1e-3 : 0.005 * Math.abs(q.ans);
        assert(Math.abs(q.solved - q.ans) <= tol, `${tag} ${q.name}: solved ${q.solved} vs ${q.ans}`);
      }
      // junction rule at every junction, the skipped one too
      for (const j of K.junctions(c)) {
        const s = j.ins.reduce((a, k) => a + c.I[k], 0) - j.outs.reduce((a, k) => a + c.I[k], 0);
        assert(Math.abs(s) < 0.02, `${tag} junction ${j.node}: ${s}`);    // given currents are rounded
      }
      // loop rule around every loop, bigger loops too
      for (const l of c.all) {
        assert(K.area(l.pts) > 0, tag + ' loop is clockwise');
        const sum = K.loopTerms(c, l).terms.reduce((a, x) => a + val(c, x), 0);
        // given values are rounded, so the sum is ≈ 0
        assert(Math.abs(sum) < 0.05, `${tag} loop sum ${sum}`);
        let at = null;                                    // edges chain end to start and close
        for (const [bi, s] of l.edges) {
          const br = c.branches[bi], from = s > 0 ? br.a : br.b;
          if (at !== null) assert.strictEqual(from, at, tag + ' loop chain');
          at = s > 0 ? br.b : br.a;
        }
      }
      // capacitor branches carry no current
      for (const br of c.branches) if (br.cap) { withCap++; assert.strictEqual(c.I[c.branches.indexOf(br)], 0); }
      if (opts.mixed && c.unknowns.some(q => q.kind !== 'I')) nonCurrent++;
      if (!opts.mixed) assert(c.unknowns.every(q => q.kind === 'I' || q.kind === 'Q'), tag + ' currents only');
      if (c.balanced) { balanced++; assert(Math.abs(c.I[4]) < 0.01, 'balanced bridge middle current'); }
      n++;
    }
    if (key === 'bridge' && !opts.caps) assert(balanced > 0, 'some bridges should be balanced');
  }
}
assert(withCap > 500, 'capacitors should show up');
assert(nonCurrent > 2000, 'mixed mode should ask for more than currents');

// hand-checked: 12 V and 6 V opposed in one loop with 2 Ω + 4 Ω → 1 A
const c = { nodes: [{}], branches: [{ a: 0, b: 0, dir: 1, els: [
  { k: 'E', v: 12, pol: 1 }, { k: 'R', v: 2 }, { k: 'E', v: 6, pol: -1 }, { k: 'R', v: 4 }] }] };
assert(K.solve(c) && Math.abs(c.branches[0].I - 1) < 1e-12);
assert.strictEqual(K.fmt(-0.5), '−0.5'); assert.strictEqual(K.fmt(1.3333), '1.333');
console.log(`ok: ${n} random circuits (${withCap} with a capacitor, ${nonCurrent} mixed with non-current unknowns) are solvable and obey both rules`);
