// Kirchhoff's rules practice: random circuits, junction + loop equations, solution.
// Pure logic (templates, generate, solve, equations) is exported for Node tests;
// the DOM part only runs in a browser.
(function () {
  'use strict';

  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  const sub = n => String(n).split('').map(d => SUB[d]).join('');
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const R_POOL = [1, 2, 3, 4, 5, 6, 8, 10, 12];
  const E_POOL = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 24];

  // ---- circuit templates ------------------------------------------------------
  // nodes: junctions (hidden: a start point that is not a real junction).
  // branches: wire path from node a to node b; slots place elements on a path
  // segment at fraction f; p = chance an optional slot is used. arrow = where the
  // branch current arrow sits. loops: [branch, +1 walk a→b | −1 walk b→a], walked
  // clockwise.
  const twoLoopGeo = {
    nodes: [{ x: 320, y: 50, dx: 0, dy: -12 }, { x: 320, y: 290, dx: 0, dy: 24 }],
    paths: [
      [[320, 50], [110, 50], [110, 290], [320, 290]],
      [[320, 50], [320, 290]],
      [[320, 50], [530, 50], [530, 290], [320, 290]]
    ],
    arrows: [{ seg: 2, f: 0.5 }, { seg: 0, f: 0.1 }, { seg: 0, f: 0.5 }],
    loops: [{ edges: [[1, 1], [0, -1]] }, { edges: [[2, 1], [1, -1]] }]
  };

  const fanY = [40, 125, 215, 300];

  const TEMPLATES = {
    single: {
      name: 'Single loop', minE: 2, maxE: 2,
      nodes: [{ x: 80, y: 50, dx: -14, dy: -8, hidden: true }],
      branches: [{
        a: 0, b: 0, path: [[80, 50], [560, 50], [560, 290], [80, 290], [80, 50]],
        slots: [{ k: 'E', seg: 0, f: 0.3 }, { k: 'R', seg: 0, f: 0.7 }, { k: 'R', seg: 1, f: 0.5, p: 0.7 },
          { k: 'E', seg: 2, f: 0.3 }, { k: 'R', seg: 2, f: 0.7 }, { k: 'R', seg: 3, f: 0.5, p: 0.5 }],
        arrow: { seg: 1, f: 0.15 }
      }],
      loops: [{ edges: [[0, 1]] }]
    },
    twoLoop: {
      name: 'Two loops', minE: 2, maxE: 3, geo: twoLoopGeo,
      slots: [
        [{ k: 'R', seg: 0, f: 0.5, p: 0.5 }, { k: 'E', seg: 1, f: 0.35, p: 0.75 }, { k: 'R', seg: 1, f: 0.7 }],
        [{ k: 'E', seg: 0, f: 0.35, p: 0.5 }, { k: 'R', seg: 0, f: 0.7 }],
        [{ k: 'E', seg: 1, f: 0.35, p: 0.75 }, { k: 'R', seg: 1, f: 0.7 }, { k: 'R', seg: 2, f: 0.5, p: 0.5 }]
      ]
    },
    oneSource: {
      name: 'One battery, series–parallel', minE: 1, maxE: 1, geo: twoLoopGeo,
      slots: [
        [{ k: 'R', seg: 0, f: 0.5, p: 0.6 }, { k: 'E', seg: 1, f: 0.5 }],
        [{ k: 'R', seg: 0, f: 0.5 }],
        [{ k: 'R', seg: 1, f: 0.5 }, { k: 'R', seg: 2, f: 0.5, p: 0.5 }]
      ]
    },
    parallel: {
      name: 'Four parallel branches', minE: 2, maxE: 4,
      nodes: [{ x: 100, y: 170, dx: -16, dy: 5 }, { x: 540, y: 170, dx: 16, dy: 5 }],
      branches: fanY.map(y => ({
        a: 0, b: 1, path: [[100, 170], [180, y], [460, y], [540, 170]],
        slots: [{ k: 'E', seg: 1, f: 0.3, p: 0.6 }, { k: 'R', seg: 1, f: 0.65 }],
        arrow: { seg: 1, f: 0.07 }
      })),
      loops: [0, 1, 2].map(k => ({ edges: [[k, 1], [k + 1, -1]] }))
    },
    ladder: {
      name: 'Three-loop ladder', minE: 2, maxE: 3,
      nodes: [{ x: 230, y: 50, dx: 0, dy: -12 }, { x: 410, y: 50, dx: 0, dy: -12 },
        { x: 230, y: 290, dx: 0, dy: 24 }, { x: 410, y: 290, dx: 0, dy: 24 }],
      branches: [
        { a: 0, b: 2, path: [[230, 50], [70, 50], [70, 290], [230, 290]],
          slots: [{ k: 'E', seg: 1, f: 0.35, p: 0.7 }, { k: 'R', seg: 1, f: 0.7 }], arrow: { seg: 0, f: 0.5 } },
        { a: 0, b: 2, path: [[230, 50], [230, 290]],
          slots: [{ k: 'E', seg: 0, f: 0.35, p: 0.4 }, { k: 'R', seg: 0, f: 0.68 }], arrow: { seg: 0, f: 0.1 } },
        { a: 0, b: 1, path: [[230, 50], [410, 50]],
          slots: [{ k: 'R', seg: 0, f: 0.55 }], arrow: { seg: 0, f: 0.3 } },
        { a: 2, b: 3, path: [[230, 290], [410, 290]],
          slots: [{ k: 'R', seg: 0, f: 0.45 }], arrow: { seg: 0, f: 0.8 } },
        { a: 1, b: 3, path: [[410, 50], [410, 290]],
          slots: [{ k: 'E', seg: 0, f: 0.35, p: 0.4 }, { k: 'R', seg: 0, f: 0.68 }], arrow: { seg: 0, f: 0.1 } },
        { a: 1, b: 3, path: [[410, 50], [570, 50], [570, 290], [410, 290]],
          slots: [{ k: 'E', seg: 1, f: 0.35, p: 0.7 }, { k: 'R', seg: 1, f: 0.7 }], arrow: { seg: 0, f: 0.5 } }
      ],
      loops: [
        { edges: [[1, 1], [0, -1]] },
        { edges: [[2, 1], [4, 1], [3, -1], [1, -1]] },
        { edges: [[5, 1], [4, -1]] }
      ]
    },
    bridge: {
      name: 'Wheatstone bridge', minE: 1, maxE: 2, bridge: true,
      nodes: [{ x: 110, y: 165, dx: -6, dy: -12 }, { x: 320, y: 60, dx: 0, dy: -12 },
        { x: 530, y: 165, dx: 6, dy: -12 }, { x: 320, y: 270, dx: 14, dy: 20 }],
      branches: [
        { a: 0, b: 1, path: [[110, 165], [320, 60]], slots: [{ k: 'R', seg: 0, f: 0.5 }], arrow: { seg: 0, f: 0.3 } },
        { a: 1, b: 2, path: [[320, 60], [530, 165]], slots: [{ k: 'R', seg: 0, f: 0.5 }], arrow: { seg: 0, f: 0.7 } },
        { a: 0, b: 3, path: [[110, 165], [320, 270]], slots: [{ k: 'R', seg: 0, f: 0.5 }], arrow: { seg: 0, f: 0.3 } },
        { a: 3, b: 2, path: [[320, 270], [530, 165]], slots: [{ k: 'R', seg: 0, f: 0.5 }], arrow: { seg: 0, f: 0.7 } },
        { a: 1, b: 3, path: [[320, 60], [320, 270]],
          slots: [{ k: 'E', seg: 0, f: 0.3, p: 0.25 }, { k: 'R', seg: 0, f: 0.6 }], arrow: { seg: 0, f: 0.86 } },
        { a: 2, b: 0, path: [[530, 165], [590, 165], [590, 318], [50, 318], [50, 165], [110, 165]],
          slots: [{ k: 'E', seg: 2, f: 0.4 }, { k: 'R', seg: 2, f: 0.7 }], arrow: { seg: 2, f: 0.12 } }
      ],
      loops: [
        { edges: [[0, 1], [4, 1], [2, -1]] },
        { edges: [[1, 1], [3, -1], [4, -1]] },
        { edges: [[2, 1], [3, 1], [5, 1]] }
      ]
    }
  };

  // Expand the shared two-loop geometry.
  for (const t of Object.values(TEMPLATES)) {
    if (!t.geo) continue;
    t.nodes = t.geo.nodes;
    t.branches = t.geo.paths.map((path, i) => ({ a: 0, b: 1, path, slots: t.slots[i], arrow: t.geo.arrows[i] }));
    t.loops = t.geo.loops;
  }

  // ---- generation ---------------------------------------------------------------
  function build(key) {
    const t = TEMPLATES[key];
    for (let tries = 0; tries < 200; tries++) {
      const branches = t.branches.map(br => ({
        a: br.a, b: br.b, path: br.path, arrow: br.arrow,
        dir: Math.random() < 0.5 ? 1 : -1,
        els: br.slots.filter(s => s.p === undefined || Math.random() < s.p)
          .map(s => ({ k: s.k, seg: s.seg, f: s.f }))
      }));
      const nE = branches.reduce((n, br) => n + br.els.filter(e => e.k === 'E').length, 0);
      if (nE < t.minE || nE > t.maxE) continue;
      // Every branch needs some resistance or the currents are undefined.
      if (branches.some(br => !br.els.some(e => e.k === 'R'))) continue;
      let ri = 0, ei = 0;
      for (const br of branches) {
        br.els.sort((p, q) => p.seg - q.seg || p.f - q.f);
        for (const e of br.els) {
          if (e.k === 'R') { e.v = pick(R_POOL); e.name = 'R' + sub(++ri); }
          else { e.v = pick(E_POOL); e.pol = Math.random() < 0.5 ? 1 : -1; e.name = 'ℰ' + sub(++ei); }
        }
      }
      branches.forEach((br, i) => { br.name = 'I' + sub(i + 1); });
      const c = { key, name: t.name, nodes: t.nodes, branches, loops: t.loops };
      if (t.bridge && !branches[4].els.some(e => e.k === 'E') && Math.random() < 0.35) {
        // Balanced bridge: R_ab / R_bc = R_ad / R_dc, so no current through the middle.
        const r = (i, v) => { branches[i].els[0].v = v; };
        const a = pick([1, 2, 3, 4, 5, 6]), b = pick([1, 2, 3, 4, 5, 6]), k = pick([2, 3]);
        r(0, a); r(1, b); r(2, k * a); r(3, k * b);
        c.balanced = true;
      }
      c.I = solve(c);
      if (!c.I) continue;
      c.all = allLoops(c);
      const bad = c.I.some((I, i) => Math.abs(I) > 15 || (Math.abs(I) < 0.02 && !(c.balanced && i === 4)));
      if (bad) continue;
      return c;
    }
    throw new Error('could not build a ' + key + ' circuit');
  }

  // ---- solving (node voltages, then branch currents) -----------------------------
  // Branch current along a→b: I = (V_a − V_b + ℰ_ab) / R_branch, where ℰ_ab counts
  // a battery positive when its + terminal faces b.
  function branchRE(br) {
    let R = 0, E = 0;
    for (const e of br.els) if (e.k === 'R') R += e.v; else E += e.pol * e.v;
    return { R, E };
  }

  function solve(c) {
    const n = c.nodes.length - 1;                 // last node is ground
    const G = Array.from({ length: n }, () => new Array(n).fill(0));
    const rhs = new Array(n).fill(0);
    for (const br of c.branches) {
      const { R, E } = branchRE(br);
      if (br.a === br.b) continue;
      const g = 1 / R;
      const add = (i, j, v) => { if (i < n && j < n) G[i][j] += v; };
      add(br.a, br.a, g); add(br.b, br.b, g); add(br.a, br.b, -g); add(br.b, br.a, -g);
      if (br.a < n) rhs[br.a] -= E * g;
      if (br.b < n) rhs[br.b] += E * g;
    }
    const V = gauss(G, rhs);
    if (!V) return null;
    V.push(0);
    // Report each current along its assumed (arrow) direction.
    return c.branches.map(br => {
      const { R, E } = branchRE(br);
      return br.dir * (V[br.a] - V[br.b] + E) / R;
    });
  }

  function gauss(A, b) {
    const n = b.length;
    const M = A.map((row, i) => row.concat(b[i]));
    for (let col = 0; col < n; col++) {
      let piv = col;
      for (let r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
      if (Math.abs(M[piv][col]) < 1e-12) return null;
      [M[col], M[piv]] = [M[piv], M[col]];
      for (let r = 0; r < n; r++) {
        if (r === col) continue;
        const k = M[r][col] / M[col][col];
        for (let j = col; j <= n; j++) M[r][j] -= k * M[col][j];
      }
    }
    return M.map((row, i) => row[n] / row[i]);
  }

  // ---- equations ----------------------------------------------------------------
  const NODE = 'abcdefgh';

  function junctions(c) {
    const out = [];
    c.nodes.forEach((nd, i) => {
      if (nd.hidden) return;
      const ins = [], outs = [];
      c.branches.forEach((br, k) => {
        if (br.a === br.b) return;
        const from = br.dir > 0 ? br.a : br.b, to = br.dir > 0 ? br.b : br.a;
        if (to === i) ins.push(k); if (from === i) outs.push(k);
      });
      out.push({ node: NODE[i], ins, outs });
    });
    return out;
  }

  // Walk a loop: every element gives a term. Resistor: −IR walking with the arrow,
  // +IR against it. Battery: +ℰ going − to +, −ℰ going + to −.
  function loopTerms(c, loop) {
    const terms = [];
    for (const [bi, s] of loop.edges) {
      const br = c.branches[bi];
      const els = s > 0 ? br.els : br.els.slice().reverse();
      for (const e of els) {
        if (e.k === 'R') terms.push({ k: 'R', e, br: bi, sign: s * br.dir > 0 ? -1 : 1 });
        else terms.push({ k: 'E', e, sign: s * e.pol });
      }
    }
    const coef = c.branches.map(() => 0);
    let emf = 0;
    for (const t of terms) if (t.k === 'R') coef[t.br] -= t.sign * t.e.v; else emf += t.sign * t.e.v;
    // coef·I = emf  (sum of IR drops equals sum of EMFs)
    let flip = coef.filter(x => x !== 0).every(x => x < 0) ? -1 : 1;
    if (coef.every(x => x === 0)) flip = 1;
    const path = [];
    for (const [bi, s] of loop.edges) {
      const br = c.branches[bi];
      if (!path.length) path.push(NODE[s > 0 ? br.a : br.b]);
      path.push(NODE[s > 0 ? br.b : br.a]);
    }
    return { terms, coef: coef.map(x => x * flip), emf: emf * flip, path };
  }

  // Every simple loop in the circuit, walked clockwise. The template's window loops
  // come first (enough for the equations); the bigger loops follow, smallest first.
  function loopPoly(c, edges) {
    const pts = [];
    for (const [bi, s] of edges) {
      const path = s > 0 ? c.branches[bi].path : c.branches[bi].path.slice().reverse();
      for (const q of path) { const l = pts[pts.length - 1]; if (!l || l[0] !== q[0] || l[1] !== q[1]) pts.push(q); }
    }
    const f = pts[0], l = pts[pts.length - 1];
    if (pts.length > 1 && f[0] === l[0] && f[1] === l[1]) pts.pop();
    return pts;
  }
  // Positive for a clockwise loop on screen (y points down).
  function area(pts) {
    let s = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; s += p[0] * q[1] - q[0] * p[1]; });
    return s / 2;
  }

  function allLoops(c) {
    const seen = new Set(), windows = [], big = [];
    const add = (edges, win) => {
      const k = edges.map(e => e[0]).sort((x, y) => x - y).join(',');
      if (seen.has(k)) return;
      seen.add(k);
      let pts = loopPoly(c, edges);
      if (area(pts) < 0) { edges = edges.slice().reverse().map(([b, s]) => [b, -s]); pts = loopPoly(c, edges); }
      (win ? windows : big).push({ edges, pts, window: win });
    };
    c.loops.forEach(l => add(l.edges, true));
    // Depth-first search from each node, keeping only loops whose lowest node is the start.
    for (let s = 0; s < c.nodes.length; s++) {
      const walk = (u, edges, visited) => c.branches.forEach((br, bi) => {
        if (edges.some(e => e[0] === bi)) return;
        let v, dir;
        if (br.a === u) { v = br.b; dir = 1; } else if (br.b === u) { v = br.a; dir = -1; } else return;
        const next = edges.concat([[bi, dir]]);
        if (v === s) add(next, false);
        else if (v > s && !visited.has(v)) walk(v, next, new Set(visited).add(v));
      });
      walk(s, [], new Set([s]));
    }
    big.sort((p, q) => p.edges.length - q.edges.length || area(p.pts) - area(q.pts));
    return windows.concat(big);
  }

  function fmt(v) {
    if (Math.abs(v) < 5e-10) return '0';
    const a = Math.abs(v);
    const s = a >= 100 ? a.toFixed(1) : a >= 10 ? a.toFixed(2) : a.toFixed(3);
    return (v < 0 ? '−' : '') + s.replace(/\.?0+$/, '');
  }

  const api = { TEMPLATES, build, solve, junctions, loopTerms, allLoops, area, fmt, gauss };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  // ---- browser UI ---------------------------------------------------------------
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  let circuit = null, showLoops = false, showAnswer = false, focus = null, jfocus = null;   // highlighted loop / junction

  function at(path, seg, f) {
    const [x1, y1] = path[seg], [x2, y2] = path[seg + 1];
    const L = Math.hypot(x2 - x1, y2 - y1) || 1;
    const ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    return { x: x1 + (x2 - x1) * f, y: y1 + (y2 - y1) * f, ux, uy };
  }
  // Normal that points away from the middle of the drawing (where labels go).
  function outward(p, cx = 320, cy = 175) {
    let nx = -p.uy, ny = p.ux;
    const d = nx * (p.x - cx) + ny * (p.y - cy);
    if (d < 0 || (Math.abs(d) < 1e-6 && nx < 0)) { nx = -nx; ny = -ny; }
    return { nx, ny };
  }
  function anchorFor(nx, ny) { return Math.abs(nx) > 0.3 ? (nx > 0 ? 'start' : 'end') : 'middle'; }
  function textAt(x, y, nx, ny, off, cls, html) {
    const tx = x + nx * off, ty = y + ny * off + (ny > 0.6 ? 10 : ny < -0.6 ? -2 : 4);
    return `<text class="${cls}" x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="${anchorFor(nx, ny)}">${html}</text>`;
  }
  // Rough box a textAt label covers (monospace, so width ≈ chars × 0.6 em).
  function textBox(x, y, nx, ny, off, chars, px) {
    const tx = x + nx * off, ty = y + ny * off + (ny > 0.6 ? 10 : ny < -0.6 ? -2 : 4);
    const w = chars * px * 0.6, a = anchorFor(nx, ny);
    const x0 = a === 'start' ? tx : a === 'end' ? tx - w : tx - w / 2;
    return [x0, ty - px * 0.8, x0 + w, ty + px * 0.25];
  }
  const overlap = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  // Does segment p→q pass through box r?
  function hits(p, q, r) {
    let t0 = 0, t1 = 1;
    const dx = q[0] - p[0], dy = q[1] - p[1];
    for (const [pp, qq] of [[-dx, p[0] - r[0]], [dx, r[2] - p[0]], [-dy, p[1] - r[1]], [dy, r[3] - p[1]]]) {
      if (pp === 0) { if (qq < 0) return false; continue; }
      const t = qq / pp;
      if (pp < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
      if (t0 > t1) return false;
    }
    return true;
  }

  const pathLen = path => path.reduce((a, p, i) => i ? a + Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) : 0, 0);

  // The first `len` units of a branch, walking out of `node`.
  function stub(br, node, len) {
    const pts = br.a === node ? br.path : br.path.slice().reverse(), out = [pts[0]];
    let left = len;
    for (let i = 1; i < pts.length && left > 0; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], L = Math.hypot(x1 - x0, y1 - y0);
      if (L <= left) { out.push(pts[i]); left -= L; } else { out.push([x0 + (x1 - x0) * left / L, y0 + (y1 - y0) * left / L]); left = 0; }
    }
    return out;
  }

  // Junction view: ring the node, colour the currents flowing in (green) and out (red).
  function junctionMarks(c, j) {
    const node = c.nodes.indexOf(c.nodes.filter(n => !n.hidden)[j]);
    let under = '';
    c.branches.forEach(br => {
      if (br.a === br.b || (br.a !== node && br.b !== node)) return;
      const into = (br.dir > 0 ? br.b : br.a) === node;
      const pts = stub(br, node, Math.min(85, pathLen(br.path) / 2 - 6));
      // arrow two-thirds of the way out, pointing along the current
      const L = pathLen(pts), w = stub({ a: 0, b: 1, path: pts }, 0, L * 0.6);
      const [x0, y0] = w[w.length - 2], [x1, y1] = w[w.length - 1], d = Math.hypot(x1 - x0, y1 - y0) || 1;
      let ux = (x1 - x0) / d, uy = (y1 - y0) / d;
      if (into) { ux = -ux; uy = -uy; }
      under += `<g class="k-j ${into ? 'in' : 'out'}"><polyline points="${pts.map(p => p.join(',')).join(' ')}"/>` +
        `<path d="M${(x1 + ux * 9).toFixed(1)} ${(y1 + uy * 9).toFixed(1)} L${(x1 - ux * 6 - uy * 8).toFixed(1)} ${(y1 - uy * 6 + ux * 8).toFixed(1)} L${(x1 - ux * 6 + uy * 8).toFixed(1)} ${(y1 - uy * 6 - ux * 8).toFixed(1)} Z"/></g>`;
    });
    const nd = c.nodes[node];
    return { under, ring: `<circle class="k-ring" cx="${nd.x}" cy="${nd.y}" r="14"/>` };
  }

  // With answers showing, "I₂ = −0.268 A" is long: try spots along each branch,
  // both sides of the wire, and keep the one that collides least, near the default.
  function placeCurrents(c, boxes, px) {
    const segs = [];
    c.branches.forEach(br => br.path.forEach((p, i) => { if (i) segs.push([br.path[i - 1], p]); }));
    const cost = r => {
      let k = 0;
      const pad = [r[0] - 3, r[1] - 3, r[2] + 3, r[3] + 3];
      for (const b of boxes) { const o = overlap(pad, b); if (o > 0) k += 500 + o; }
      for (const [p, q] of segs) if (hits(p, q, r)) k += 400;
      if (r[0] < -38 || r[2] > 678 || r[1] < 2 || r[3] > 348) k += 1000;
      return k;
    };
    // short branches have the fewest free spots, so they choose first
    const order = c.branches.map((br, k) => k).sort((x, y) => pathLen(c.branches[x].path) - pathLen(c.branches[y].path));
    const out = [];
    order.forEach(k => {
      const br = c.branches[k];
      const text = `${br.name} = ${fmt(c.I[k])} A`;
      const home = at(br.path, br.arrow.seg, br.arrow.f);
      let best = null;
      br.path.forEach((q0, seg) => {
        if (seg === br.path.length - 1) return;
        const q1 = br.path[seg + 1], L = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]);
        for (let d = 20; d <= L - 20; d += 6) {
          const p = at(br.path, seg, d / L);
          if (br.els.some(e => e.seg === seg && Math.abs(e.f * L - d) < 30)) continue;
          const o = outward(p);
          for (const side of [-1, 1]) for (const off of [14, 30]) {
            const r = textBox(p.x, p.y, side * o.nx, side * o.ny, off, text.length, px);
            const arrowBox = [p.x - 9, p.y - 9, p.x + 9, p.y + 9];
            const score = cost(r) + boxes.reduce((a, b) => a + (overlap(arrowBox, b) > 0 ? 300 : 0), 0) +
              0.4 * Math.hypot(p.x - home.x, p.y - home.y) + (side === 1 ? 15 : 0) + (off > 14 ? 25 : 0);
            if (!best || score < best.score) best = { score, p, off, r, arrowBox, nx: side * o.nx, ny: side * o.ny };
          }
        }
      });
      boxes.push(best.r, best.arrowBox);
      out[k] = { p: best.p, nx: best.nx, ny: best.ny, off: best.off };
    });
    return out;
  }

  function drawResistor(p) {
    const n = 6, half = 20, amp = 7, nx = -p.uy, ny = p.ux;
    let d = `M${p.x - p.ux * half} ${p.y - p.uy * half}`;
    for (let i = 1; i < n * 2; i += 2) {
      const t = -half + (i * half) / n, s = (i % 4 === 1 ? 1 : -1) * amp;
      d += ` L${(p.x + p.ux * t + nx * s).toFixed(1)} ${(p.y + p.uy * t + ny * s).toFixed(1)}`;
    }
    d += ` L${p.x + p.ux * half} ${p.y + p.uy * half}`;
    return `<path class="k-res" d="${d}"/>`;
  }

  function drawBattery(p, pol) {
    const nx = -p.uy, ny = p.ux, g = 5;
    const px = p.x + p.ux * g * pol, py = p.y + p.uy * g * pol;   // + plate (long)
    const mx = p.x - p.ux * g * pol, my = p.y - p.uy * g * pol;   // − plate (short)
    const plus = { x: p.x + p.ux * 13 * pol - nx * 14, y: p.y + p.uy * 13 * pol - ny * 14 + 4 };
    return `<line class="k-plus" x1="${px - nx * 16}" y1="${py - ny * 16}" x2="${px + nx * 16}" y2="${py + ny * 16}"/>` +
      `<line class="k-minus" x1="${mx - nx * 8}" y1="${my - ny * 8}" x2="${mx + nx * 8}" y2="${my + ny * 8}"/>` +
      `<text class="k-sign" x="${plus.x.toFixed(1)}" y="${plus.y.toFixed(1)}" text-anchor="middle">+</text>`;
  }

  // Shift a clockwise loop polygon inward by d so each loop gets its own lane.
  // Sharp corners get a bevel (two points) instead of a long miter spike.
  function inset(pts, d) {
    const n = pts.length, out = [];
    if (n < 3) return pts;
    pts.forEach((q, i) => {
      const p = pts[(i - 1 + n) % n], r = pts[(i + 1) % n];
      const l1 = Math.hypot(q[0] - p[0], q[1] - p[1]), l2 = Math.hypot(r[0] - q[0], r[1] - q[1]);
      const a = [-(q[1] - p[1]) / l1, (q[0] - p[0]) / l1], b = [-(r[1] - q[1]) / l2, (r[0] - q[0]) / l2];
      let mx = a[0] + b[0], my = a[1] + b[1];
      const ml = Math.hypot(mx, my) || 1; mx /= ml; my /= ml;
      const cos = mx * a[0] + my * a[1];
      if (cos > 0.7) out.push([q[0] + mx * d / cos, q[1] + my * d / cos]);
      else out.push([q[0] + a[0] * d, q[1] + a[1] * d], [q[0] + b[0] * d, q[1] + b[1] * d]);
    });
    return out;
  }

  function trace(l, i) {
    const d = l.window ? 7 : 7 + 4 * (i - circuit.loops.length + 1);
    const pts = l.pts.length < 3 ? l.pts : inset(l.pts, d);
    const cls = (l.window ? '' : ' big') + (jfocus !== null ? ' off' : focus === null ? '' : focus === i ? ' on' : ' off');
    let g = `<g class="k-trace${cls}" style="--lc: var(--l${i})"><path d="M${pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L')} Z"/>`;
    let best = -1, bestLen = 0;
    pts.forEach((p, k) => {
      const q = pts[(k + 1) % pts.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (L > bestLen) { bestLen = L; best = k; }
      if (L < 70) return;
      // chevron showing the clockwise walk
      const ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L, f = L > 200 ? [0.3, 0.75] : [0.35];
      f.forEach(t => {
        const x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t;
        g += `<path class="hd" d="M${(x + ux * 6).toFixed(1)} ${(y + uy * 6).toFixed(1)} L${(x - ux * 5 - uy * 6).toFixed(1)} ${(y - uy * 5 + ux * 6).toFixed(1)} L${(x - ux * 5 + uy * 6).toFixed(1)} ${(y - uy * 5 - ux * 6).toFixed(1)} Z"/>`;
      });
    });
    const p = pts[best], q = pts[(best + 1) % pts.length];
    const t = [0.5, 0.3, 0.7, 0.4, 0.6, 0.2, 0.8][i % 7];   // spread badges out
    const x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t;
    g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10"/><text x="${x.toFixed(1)}" y="${(y + 4.5).toFixed(1)}" text-anchor="middle">${i + 1}</text></g>`;
    return g;
  }

  function draw() {
    const c = circuit;
    let wires = '', parts = '', labels = '', arrows = '';
    const px = matchMedia('(max-width: 640px)').matches ? 18 : 14, boxes = [];
    c.branches.forEach(br => {
      wires += `<polyline class="k-wire" points="${br.path.map(p => p.join(',')).join(' ')}"/>`;
      for (const e of br.els) {
        const p = at(br.path, e.seg, e.f);
        const len = e.k === 'R' ? 20 : 5;   // resistor ends / battery plates
        parts += `<line class="k-gap" x1="${p.x - p.ux * len}" y1="${p.y - p.uy * len}" x2="${p.x + p.ux * len}" y2="${p.y + p.uy * len}"/>`;
        parts += e.k === 'R' ? drawResistor(p) : drawBattery(p, e.pol);
        const { nx, ny } = outward(p);
        const unit = e.k === 'R' ? 'Ω' : 'V';
        const off = e.k === 'R' ? 14 : 22;
        labels += textAt(p.x, p.y, nx, ny, off, 'k-val', `<tspan class="nm">${e.name}</tspan> ${e.v} ${unit}`);
        boxes.push(textBox(p.x, p.y, nx, ny, off, `${e.name} ${e.v} ${unit}`.length, px),
          // the symbol itself: 40 long and about 20 wide along its wire
          [p.x - Math.max(10, 21 * Math.abs(p.ux)), p.y - Math.max(10, 21 * Math.abs(p.uy)),
           p.x + Math.max(10, 21 * Math.abs(p.ux)), p.y + Math.max(10, 21 * Math.abs(p.uy))]);
      }
    });
    c.nodes.forEach((nd, i) => boxes.push([nd.x - 7, nd.y - 7, nd.x + 7, nd.y + 7], textBox(nd.x + nd.dx, nd.y + nd.dy - 4, 0, 0, 0, 1, px + 4)));
    // current arrows along the assumed direction; with answers showing, labels get their values
    const spots = showAnswer ? placeCurrents(c, boxes, px)
      : c.branches.map(br => { const p = at(br.path, br.arrow.seg, br.arrow.f), o = outward(p); return { p, nx: -o.nx, ny: -o.ny, off: 14 }; });
    c.branches.forEach((br, k) => {
      const { p, nx: lx, ny: ly, off } = spots[k];
      const dx = p.ux * br.dir, dy = p.uy * br.dir, nx = -dy, ny = dx;
      arrows += `<path class="k-arrow" d="M${p.x + dx * 8} ${p.y + dy * 8} L${p.x - dx * 6 + nx * 6} ${p.y - dy * 6 + ny * 6} L${p.x - dx * 6 - nx * 6} ${p.y - dy * 6 - ny * 6} Z"/>`;
      arrows += textAt(p.x, p.y, lx, ly, off, 'k-cur', showAnswer
        ? `${br.name} = <tspan class="ans">${fmt(c.I[k])} A</tspan>` : br.name);
    });
    let nodes = '';
    c.nodes.forEach((nd, i) => {
      nodes += nd.hidden
        ? `<circle class="k-start" cx="${nd.x}" cy="${nd.y}" r="5"/>`
        : `<circle class="k-node" cx="${nd.x}" cy="${nd.y}" r="5.5"/>`;
      nodes += `<text class="k-nl" x="${nd.x + nd.dx}" y="${nd.y + nd.dy}" text-anchor="middle">${NODE[i]}</text>`;
    });
    let traces = '';
    if (showLoops) {
      // traces sit under the wires; the highlighted loop is drawn last so it is on top
      const order = c.all.map((l, i) => i).filter(i => i !== focus);
      if (focus !== null) order.push(focus);
      traces = order.map(i => trace(c.all[i], i)).join('');
    }
    const jm = showLoops && jfocus !== null ? junctionMarks(c, jfocus) : { under: '', ring: '' };
    $('kSvg').innerHTML = traces + jm.under + wires + parts + nodes + jm.ring + labels + arrows;
    $('kSvg').setAttribute('aria-label', `${c.name} circuit with ${c.branches.length} branch currents`);
  }

  function signed(coef, name, first) {
    if (coef === 0) return '';
    const a = Math.abs(coef), s = coef < 0 ? (first ? '−' : ' − ') : (first ? '' : ' + ');
    return `${s}${a === 1 ? '' : a}${name}`;
  }
  function lhs(coef, names) {
    let out = '';
    coef.forEach((v, k) => { if (v) out += signed(v, names[k], !out); });
    return out || '0';
  }

  function stepsHtml() {
    const c = circuit, names = c.branches.map(b => b.name);
    const nb = c.branches.length, nj = c.nodes.filter(n => !n.hidden).length;
    const js = junctions(c);
    let h = `<h3>1 · Count</h3><p>${nb} unknown current${nb > 1 ? 's' : ''} (${names.join(', ')}), drawn with an assumed direction. ` +
      (nj ? `${nj} junctions give ${nj - 1} independent junction equation${nj - 1 === 1 ? '' : 's'} and ` +
        `${c.loops.length} loop${c.loops.length > 1 ? 's give' : ' gives'} the rest.</p>`
        : 'No junctions, so the same current flows all the way round and one loop equation is enough.</p>');
    if (js.length) {
      h += '<h3>2 · Junction rule <span class="muted">current in = current out</span></h3>' +
        '<p class="rules">Tap a junction to see its currents: <span class="jin">in</span> and <span class="jout">out</span>.</p><ul class="eq">';
      js.forEach((j, i) => {
        const side = ks => ks.length ? ks.map(k => names[k]).join(' + ') : '0';
        const skip = i === js.length - 1;
        h += `<li${skip ? ' class="skip"' : ''}><button type="button" class="jq${jfocus === i ? ' on' : ''}" data-junction="${i}" aria-pressed="${jfocus === i}">` +
          `<b>${j.node}</b><span class="jin">${side(j.ins)}</span> = <span class="jout">${side(j.outs)}</span>${skip ? ' <i>(repeats the others; skip it)</i>' : ''}</button></li>`;
      });
      h += '</ul>';
    }
    h += `<h3>${js.length ? 3 : 2} · Loop rule <span class="muted">ΣΔV = 0 around any closed loop</span></h3>` +
      '<p class="rules">Walk each loop clockwise. Resistor <b>with</b> the arrow: −IR, <b>against</b> it: +IR. Battery − → +: +ℰ, + → −: −ℰ.</p>';
    const card = (l, i) => {
      const lt = loopTerms(c, l);
      let walk = '';
      lt.terms.forEach((t, j) => {
        const s = t.sign < 0 ? (j ? ' − ' : '−') : (j ? ' + ' : '');
        walk += t.k === 'R' ? `${s}${t.e.v === 1 ? '' : t.e.v}${names[t.br]}` : `${s}${t.e.v}`;
      });
      const why = lt.terms.map(t => t.k === 'R'
        ? `${t.e.name}: ${t.sign < 0 ? 'with' : 'against'} ${names[t.br]}`
        : `${t.e.name}: ${t.sign > 0 ? '− → +' : '+ → −'}`).join(' · ');
      return `<button type="button" class="lp${focus === i ? ' on' : ''}" data-loop="${i}" aria-pressed="${focus === i}" style="--lc: var(--l${i})">` +
        `<span class="lh">Loop ${i + 1} <span class="muted">${lt.path.join(' → ')}</span></span>` +
        `<span class="m">${walk} = 0</span><span class="why">${why}</span>` +
        `<span class="m r">${lhs(lt.coef, names)} = ${fmt(lt.emf)}</span></button>`;
    };
    const need = c.loops.length, extra = c.all.length - need;
    h += `<p class="rules">Tap a loop to highlight its trace on the circuit.</p>`;
    h += `<h4>Loops you need <span class="muted">${need}</span></h4>` + c.all.slice(0, need).map(card).join('');
    if (extra) {
      h += `<h4>Bigger loops <span class="muted">${extra}</span></h4>` +
        '<p class="rules">These run around more than one window. Each one is a sum of the loops above, so it adds no new information, ' +
        'but you can use one in place of a window loop, or plug your answers in to check them.</p>' +
        c.all.slice(need).map((l, k) => card(l, need + k)).join('');
    }
    h += `<p class="rules">${nb === 1 ? 'Solve for I₁. ' : `${nb} equations, ${nb} unknowns: substitute the junction equations into the loop equations and solve. `}` +
      'A negative answer means the current really flows against your arrow, and that is fine.</p>';
    return h;
  }

  function answerHtml() {
    const c = circuit, names = c.branches.map(b => b.name);
    let h = `<h3>Answer</h3><ul class="eq ans">`;
    c.I.forEach((I, k) => {
      const note = Math.abs(I) < 5e-10 ? 'no current' : I < 0 ? 'flows against the arrow' : 'flows with the arrow';
      h += `<li><b>${names[k]}</b>${fmt(I)} A <i>${note}</i></li>`;
    });
    h += '</ul>';
    if (c.balanced) h += `<p class="rules"><b>Balanced bridge:</b> R₁/R₂ = R₃/R₄, so b and d sit at the same potential and no current crosses the middle (${names[4]} = 0).</p>`;
    h += '<h3>Check the loops</h3><p class="rules">Currents shown rounded, so the sums come out ≈ 0; with exact currents each is exactly 0.</p><ul class="eq">';
    c.all.forEach((l, i) => {
      const lt = loopTerms(c, l);
      let s = '';
      lt.terms.forEach((t, j) => {
        const sg = t.sign < 0 ? (j ? ' − ' : '−') : (j ? ' + ' : '');
        s += t.k === 'R' ? `${sg}${t.e.v}(${fmt(c.I[t.br])})` : `${sg}${t.e.v}`;
      });
      h += `<li><b style="color: var(--l${i})">${i + 1}</b>${s} ≈ 0 ✓</li>`;
    });
    h += '</ul><h3>Each resistor</h3><table class="rt"><tr><th></th><th>|I|</th><th>ΔV = |I|R</th><th>P = I²R</th></tr>';
    c.branches.forEach((br, k) => br.els.filter(e => e.k === 'R').forEach(e => {
      const I = Math.abs(c.I[k]);
      h += `<tr><td>${e.name} ${e.v} Ω</td><td>${fmt(I)} A</td><td>${fmt(I * e.v)} V</td><td>${fmt(I * I * e.v)} W</td></tr>`;
    }));
    return h + '</table>';
  }

  function chipsHtml() {
    const c = circuit, js = junctions(c), names = c.branches.map(b => b.name);
    let h = '';
    if (js.length) {
      h += '<span class="row"><span class="muted">Junctions</span>' + js.map((j, i) =>
        `<button type="button" class="jc" data-junction="${i}" aria-pressed="${jfocus === i}" title="Junction ${j.node}">${j.node}</button>`).join('');
      if (jfocus !== null) {
        const j = js[jfocus], side = ks => ks.length ? ks.map(k => names[k]).join(' + ') : '0';
        const num = ks => ks.length ? ks.map(k => fmt(c.I[k])).join(' + ') : '0';
        h += `<span class="jeq"><span class="jin">${side(j.ins)}</span> = <span class="jout">${side(j.outs)}</span>` +
          (showAnswer ? ` <span class="muted">→ ${num(j.ins)} = ${num(j.outs)}</span>` : '') + '</span>';
      }
      h += '</span>';
    }
    h += '<span class="row"><span class="muted">Loops</span>' + c.all.map((l, i) =>
      `${i === c.loops.length ? '<span class="sep" aria-hidden="true"></span>' : ''}` +
      `<button type="button" data-loop="${i}" aria-pressed="${focus === i}" style="--lc: var(--l${i})" ` +
      `title="Loop ${i + 1}${l.window ? '' : ' (bigger loop)'}">${i + 1}</button>`).join('') + '</span>';
    return h;
  }

  function render() {
    draw();
    $('kSteps').innerHTML = showLoops ? stepsHtml() : '';
    $('kChips').hidden = !showLoops;
    $('kChips').innerHTML = showLoops ? chipsHtml() : '';
    $('kAnswer').innerHTML = showAnswer ? answerHtml() : '';
    $('kLoops').setAttribute('aria-pressed', showLoops);
    $('kShow').setAttribute('aria-pressed', showAnswer);
    $('kWork').hidden = !showLoops && !showAnswer;
  }

  function inputs() {
    $('kInputs').innerHTML = circuit.branches.map((br, k) =>
      `<label class="ki"><span>${br.name}</span><input type="text" id="kIn${k}" autocomplete="off" placeholder="amps"><b id="kMark${k}" aria-live="polite"></b></label>`).join('');
    $('kScore').textContent = '';
  }

  function check() {
    let right = 0, filled = 0;
    circuit.I.forEach((I, k) => {
      const raw = $('kIn' + k).value.trim().replace('−', '-').replace(',', '.');
      const mark = $('kMark' + k);
      if (!raw) { mark.textContent = ''; mark.className = ''; return; }
      filled++;
      const v = Number(raw);
      const ok = Number.isFinite(v) && Math.abs(v - I) <= Math.max(0.01, 0.02 * Math.abs(I));
      const flipped = !ok && Number.isFinite(v) && Math.abs(v + I) <= Math.max(0.01, 0.02 * Math.abs(I));
      if (ok) right++;
      mark.textContent = ok ? '✓' : flipped ? '± sign' : '✗';
      mark.className = ok ? 'ok' : 'no';
      mark.title = flipped ? 'Right size, wrong sign: check the direction of your arrow' : '';
    });
    $('kScore').textContent = filled ? `${right} / ${circuit.I.length} right` : 'Type your currents first';
  }

  function fresh() {
    const sel = $('kType').value;
    const keys = Object.keys(TEMPLATES);
    let key = sel === 'random' ? pick(keys) : sel;
    if (sel === 'random' && circuit && keys.length > 1) while (key === circuit.key) key = pick(keys);
    circuit = build(key);
    showLoops = false; showAnswer = false; focus = null; jfocus = null;
    $('kName').textContent = circuit.name;
    inputs(); render();
  }

  document.addEventListener('DOMContentLoaded', () => {
    $('kType').innerHTML = '<option value="random">Random type</option>' +
      Object.entries(TEMPLATES).map(([k, t]) => `<option value="${k}">${esc(t.name)}</option>`).join('');
    $('kNew').addEventListener('click', fresh);
    $('kType').addEventListener('change', fresh);
    $('kLoops').addEventListener('click', () => { showLoops = !showLoops; focus = null; jfocus = null; render(); });
    // one highlight at a time: a loop or a junction
    const pickLoop = e => {
      const b = e.target.closest('[data-loop], [data-junction]');
      if (!b) return;
      const attr = b.dataset.loop !== undefined ? 'loop' : 'junction', i = +b.dataset[attr];
      if (attr === 'loop') { focus = focus === i ? null : i; jfocus = null; }
      else { jfocus = jfocus === i ? null : i; focus = null; }
      render();
      const again = e.currentTarget.querySelector(`[data-${attr}="${i}"]`);
      if (again) again.focus();
    };
    $('kSteps').addEventListener('click', pickLoop);
    $('kChips').addEventListener('click', pickLoop);
    $('kShow').addEventListener('click', () => { showAnswer = !showAnswer; render(); });
    $('kCheck').addEventListener('click', check);
    $('kInputs').addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
    // ?type=bridge links straight to one circuit type; &loops / &answer open the steps.
    const q = new URLSearchParams(location.search);
    if (Object.hasOwn(TEMPLATES, q.get('type') || '')) $('kType').value = q.get('type');
    fresh();
    if (q.has('loops') || q.has('answer')) {
      showLoops = q.has('loops'); showAnswer = q.has('answer');
      const f = +q.get('loops') - 1;                       // ?loops=4 highlights loop 4
      if (showLoops && Number.isInteger(f) && f >= 0 && f < circuit.all.length) focus = f;
      const jn = +q.get('junction') - 1;                   // &junction=1 highlights the first junction
      if (showLoops && Number.isInteger(jn) && jn >= 0 && jn < junctions(circuit).length) { jfocus = jn; focus = null; }
      render();
    }
  });
})();
