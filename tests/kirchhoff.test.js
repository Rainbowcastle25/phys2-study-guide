// node tests/kirchhoff.test.js : random circuits must satisfy both Kirchhoff rules.
const assert = require('assert');
const K = require('../js/kirchhoff.js');

let n = 0;
const LOOPS = { single: 1, twoLoop: 3, oneSource: 3, parallel: 6, ladder: 6, bridge: 7 };
for (const key of Object.keys(K.TEMPLATES)) {
  let balanced = 0;
  for (let t = 0; t < 2000; t++) {
    const c = K.build(key);
    // loop count = branches − junctions + 1
    const nj = c.nodes.length;
    assert.strictEqual(c.loops.length, c.branches.length - nj + 1, key + ' loop count');
    // junction rule
    for (const j of K.junctions(c)) {
      const s = j.ins.reduce((a, k) => a + c.I[k], 0) - j.outs.reduce((a, k) => a + c.I[k], 0);
      assert(Math.abs(s) < 1e-9, `${key} junction ${j.node}: ${s}`);
    }
    // loop rule, both the term walk and the simplified equation
    for (const l of c.loops) {
      const lt = K.loopTerms(c, l);
      const walk = lt.terms.reduce((a, x) => a + x.sign * (x.k === 'R' ? x.e.v * c.I[x.br] : x.e.v), 0);
      assert(Math.abs(walk) < 1e-9, `${key} loop walk ${walk}`);
      const lhs = lt.coef.reduce((a, v, k) => a + v * c.I[k], 0);
      assert(Math.abs(lhs - lt.emf) < 1e-9, `${key} simplified loop`);
      // loop edges must chain end to start
      let at = null;
      for (const [bi, s] of l.edges) {
        const br = c.branches[bi], from = s > 0 ? br.a : br.b, to = s > 0 ? br.b : br.a;
        if (at !== null) assert.strictEqual(from, at, key + ' loop chain');
        at = to;
      }
      const br0 = c.branches[l.edges[0][0]];
      assert.strictEqual(at, l.edges[0][1] > 0 ? br0.a : br0.b, key + ' loop closes');
    }
    // every simple loop (windows + bigger loops) is clockwise and obeys the loop rule
    assert.strictEqual(c.all.length, LOOPS[key], key + ' total loops');
    for (const l of c.all) {
      assert(K.area(l.pts) > 0, key + ' loop is clockwise');
      const lt = K.loopTerms(c, l);
      const walk = lt.terms.reduce((a, x) => a + x.sign * (x.k === 'R' ? x.e.v * c.I[x.br] : x.e.v), 0);
      assert(Math.abs(walk) < 1e-9, `${key} big loop walk ${walk}`);
    }
    assert(c.I.every(Number.isFinite));
    if (c.balanced) { balanced++; assert(Math.abs(c.I[4]) < 1e-9, 'balanced bridge middle current'); }
    n++;
  }
  if (key === 'bridge') assert(balanced > 0, 'some bridges should be balanced');
}
// a hand-checked case: 12 V and 6 V opposed in one loop with 2 Ω + 4 Ω → 1 A
const c = { nodes: [{}], branches: [{ a: 0, b: 0, dir: 1, els: [
  { k: 'E', v: 12, pol: 1 }, { k: 'R', v: 2 }, { k: 'E', v: 6, pol: -1 }, { k: 'R', v: 4 }] }] };
assert(Math.abs(K.solve(c)[0] - 1) < 1e-12);
assert.strictEqual(K.fmt(-0.5), '−0.5'); assert.strictEqual(K.fmt(1.3333), '1.333');
console.log(`ok: ${n} random circuits satisfy the junction and loop rules`);
