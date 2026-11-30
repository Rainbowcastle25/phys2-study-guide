// Charge sandbox drawn behind the study pages.
// Click bare page area:  left = electron, right = proton (both pinned).
// Shift-click empty area: same charge, but free to move.
// Shift-click a charge:   toggle it between pinned and free.
// Free charges feel Coulomb forces from every other charge and fly off screen.
(() => {
  const MAX = 80;            // charge limit
  const K = 4.0e6;           // Coulomb constant in sandbox units (px³/s² per unit mass)
  const SOFT = 14;           // softening length (px) so close passes stay finite
  const M_E = 1, M_P = 30;   // proton mass scaled down from 1836 m_e so it visibly moves
  const R = 10;              // drawn radius
  const HIT = 16;            // click radius for picking a charge
  const TRAIL = 46;
  const GRID = 44;           // field-arrow spacing
  const B0 = 3;              // external field strength: electron ω = qB/m = 3 rad/s
  // Screen coordinates have y pointing down, so +z (out of the page) is
  // handled by converting to math coordinates where it matters (see bAt).

  const cv = document.createElement('canvas');
  cv.id = 'field-bg'; cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1;
  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize(); addEventListener('resize', resize);

  // Theme colors, refreshed when the theme toggles.
  let C = {};
  function colors() {
    const s = getComputedStyle(document.documentElement);
    const v = n => s.getPropertyValue(n).trim();
    C = { p: v('--accent'), e: v('--structure'), ink: v('--ink'), muted: v('--muted'), paper: v('--paper'), mag: v('--ok') };
  }
  colors();
  new MutationObserver(colors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  const store = {
    get(k, d) { try { const v = localStorage.getItem('p2.bg.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('p2.bg.' + k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };

  let Q = [];           // charges: {x, y, vx, vy, q, m, free, trail, tag, tagT}
  let paused = false, arrows = store.get('arrows', true), vecs = store.get('vecs', true), bmarks = store.get('bmarks', true), flown = 0;
  let bext = 0;   // external B: 0 off, +1 out of page, −1 into page
  let touchMode = { q: -1, free: false, del: false };
  let lines = store.get('lines', true), equip = store.get('equip', false);

  // ---- Placement ----
  // Only bare page area counts: no clicks through panels, text or controls.
  const BG = 'html, body, main, .wrap, .guide, .pages, .hero';
  const isBg = t => t instanceof Element && t.matches(BG) && !(getSelection && String(getSelection()).length);
  const nearest = (x, y) => {
    let best = null, bd = HIT * HIT;
    for (const c of Q) { const d = (c.x - x) ** 2 + (c.y - y) ** 2; if (d < bd) { bd = d; best = c; } }
    return best;
  };
  function tag(c, text) { c.tag = text; c.tagT = performance.now(); }
  function remove(x, y) {
    const hit = nearest(x, y);
    if (hit) { Q.splice(Q.indexOf(hit), 1); hud(); draw(); }
  }
  function act(x, y, q, shift) {
    const hit = nearest(x, y);
    if (shift && hit) {               // release or re-pin an existing charge
      hit.free = !hit.free;
      if (!hit.free) { hit.vx = hit.vy = 0; hit.trail = []; }
      tag(hit, hit.free ? 'free: it moves' : 'pinned');
      return draw();
    }
    if (Q.length >= MAX) { const c = Q[0]; tag(c, 'limit ' + MAX); return; }
    const c = { x, y, vx: 0, vy: 0, q, m: q > 0 ? M_P : M_E, free: shift, trail: [] };
    tag(c, (q > 0 ? 'proton' : 'electron') + (shift ? ' (free)' : ''));
    Q.push(c);
    if (help) { help = false; store.set('help', false); }   // first charge: tuck the help away
    hud(); draw();
  }

  addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || (e.button !== 0 && e.button !== 2) || !isBg(e.target)) return;
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) return remove(e.clientX, e.clientY);   // ctrl/⌘-click deletes
    act(e.clientX, e.clientY, e.button === 2 ? +1 : -1, e.shiftKey);
  });
  addEventListener('contextmenu', e => { if (isBg(e.target)) e.preventDefault(); });
  // Touch and pen: a tap uses the mode chosen in the control bar.
  let lastType = 'mouse';
  addEventListener('pointerup', e => { lastType = e.pointerType; }, true);
  addEventListener('click', e => {
    if (lastType === 'mouse' || !isBg(e.target)) return;
    if (touchMode.del) return remove(e.clientX, e.clientY);
    act(e.clientX, e.clientY, touchMode.q, touchMode.free);
  });

  // ---- Physics ----
  function step(dt) {
    const n = Q.length;
    for (let i = 0; i < n; i++) {
      const a = Q[i]; if (!a.free) continue;
      let ax = 0, ay = 0;
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const b = Q[j], dx = a.x - b.x, dy = a.y - b.y;
        const r2 = dx * dx + dy * dy + SOFT * SOFT, inv = 1 / (r2 * Math.sqrt(r2));
        const f = K * a.q * b.q * inv;   // like charges: f > 0, pushes a away from b
        ax += f * dx; ay += f * dy;
      }
      a.vx += ax / a.m * dt; a.vy += ay / a.m * dt;
      if (bext) {
        // F = q v × B with B = bext·B0 out of the page. In screen coordinates
        // (y down) this turns v by θ = qBdt/m: a proton moving right in an
        // out-of-page field is pushed down the screen.
        const th = a.q * bext * B0 * dt / a.m, c = Math.cos(th), s = Math.sin(th);
        const vx = a.vx * c - a.vy * s, vy = a.vx * s + a.vy * c;
        a.vx = vx; a.vy = vy;
      }
    }
    for (const a of Q) if (a.free) { a.x += a.vx * dt; a.y += a.vy * dt; }
  }

  function fieldAt(x, y) {
    let ex = 0, ey = 0;
    for (const b of Q) {
      const dx = x - b.x, dy = y - b.y, r2 = dx * dx + dy * dy + SOFT * SOFT, inv = 1 / (r2 * Math.sqrt(r2));
      ex += b.q * dx * inv; ey += b.q * dy * inv;
    }
    return [ex, ey];
  }

  // B_z (out of page > 0) at a point from all moving charges:
  // B = (μ0/4π) q v × r̂ / r², valid for v ≪ c. Units are arbitrary; only
  // the direction and relative size are drawn.
  function bAt(x, y) {
    let bz = 0;
    for (const b of Q) {
      if (!b.free || (b.vx === 0 && b.vy === 0)) continue;
      const rx = x - b.x, ry = y - b.y, r2 = rx * rx + ry * ry + SOFT * SOFT, inv = 1 / (r2 * Math.sqrt(r2));
      // (v × r)_z in math coords (y up) = −(vx·ry − vy·rx) in screen coords
      bz += -b.q * (b.vx * ry - b.vy * rx) * inv;
    }
    return bz;
  }

  // Net Coulomb force on charge a from every other charge (sandbox units).
  function force(a) {
    let fx = 0, fy = 0;
    for (const b of Q) {
      if (b === a) continue;
      const dx = a.x - b.x, dy = a.y - b.y, r2 = dx * dx + dy * dy + SOFT * SOFT, inv = 1 / (r2 * Math.sqrt(r2));
      fx += K * a.q * b.q * inv * dx; fy += K * a.q * b.q * inv * dy;
    }
    return [fx, fy];
  }

  // side = +1 / −1 puts the arrow (shifted 4 px) and its label on opposite
  // sides, so F and v stay readable even when they point the same way.
  // label is "F" or ["F", "E"] for a subscript. side 0 puts the label past the tip.
  function arrow(x, y, ux, uy, L, col, dashed, label, side) {
    x += -uy * 4 * side; y += ux * 4 * side;
    const x2 = x + ux * L, y2 = y + uy * L;
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = dashed ? 2 : 2.6;
    ctx.setLineDash(dashed ? [5, 4] : []);
    ctx.beginPath(); ctx.moveTo(x + ux * R, y + uy * R); ctx.lineTo(x2 - ux * 6, y2 - uy * 6); ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - ux * 10 - uy * 5, y2 - uy * 10 + ux * 5); ctx.lineTo(x2 - ux * 10 + uy * 5, y2 - uy * 10 - ux * 5); ctx.closePath(); ctx.fill();
    const [main, sub] = Array.isArray(label) ? label : [label, ''];
    const lx = side ? x2 + ux * 4 - uy * 13 * side : x2 + ux * 12, ly = side ? y2 + uy * 4 + ux * 13 * side : y2 + uy * 12;
    ctx.font = 'italic 600 14px "Source Serif 4", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = sub ? ctx.measureText(main).width : 0;
    ctx.fillText(main, lx - (sub ? 4 : 0), ly);
    if (sub) { ctx.font = '600 10px "DM Mono", monospace'; ctx.fillText(sub, lx - 4 + w / 2 + 4, ly + 5); }
    ctx.textBaseline = 'alphabetic';
  }

  // Softened potential, consistent with fieldAt (units 1/px).
  function vAt(x, y) {
    let v = 0;
    for (const b of Q) { const dx = x - b.x, dy = y - b.y; v += b.q / Math.sqrt(dx * dx + dy * dy + SOFT * SOFT); }
    return v;
  }

  // Field lines: E = −∇V, so these follow the steepest descent of V.
  // Trace forward from + charges and backward from − charges (RK2 steps).
  // A line from a − charge is drawn only if it escapes, because lines that
  // end on a + charge were already drawn from that + charge.
  // Both tracings only change when a charge moves, so they are cached on a
  // key of charge positions and window size.
  const sceneKey = () => W + 'x' + H + ':' + Q.map(c => c.q + '@' + c.x.toFixed(1) + ',' + c.y.toFixed(1)).join('|');
  let lineCache = { key: '', v: null }, equipCache = { key: '', v: null };
  function traceLines() {
    const key = sceneKey();
    if (lineCache.key === key) return lineCache.v;
    const out = [], per = Q.length > 30 ? 8 : 12, ds = 4, margin = 60, maxN = Q.length > 20 ? 350 : 700;
    for (const c of Q) {
      const dir = c.q > 0 ? 1 : -1;
      for (let k = 0; k < per; k++) {
        const th = (k + 0.5) / per * 2 * Math.PI;
        let x = c.x + Math.cos(th) * (R + 2), y = c.y + Math.sin(th) * (R + 2);
        const pts = [[x, y]];
        let ended = 'out';
        for (let n = 0; n < maxN; n++) {
          let [ex, ey] = fieldAt(x, y); let m = Math.hypot(ex, ey); if (m < 1e-9) { ended = 'stall'; break; }
          const mx = x + dir * ex / m * ds / 2, my = y + dir * ey / m * ds / 2;
          [ex, ey] = fieldAt(mx, my); m = Math.hypot(ex, ey); if (m < 1e-9) { ended = 'stall'; break; }
          x += dir * ex / m * ds; y += dir * ey / m * ds;
          pts.push([x, y]);
          if (x < -margin || y < -margin || x > W + margin || y > H + margin) break;
          let hit = null;
          for (const b of Q) if (b !== c && (b.x - x) ** 2 + (b.y - y) ** 2 < R * R) { hit = b; break; }
          if (hit) { ended = hit.q * c.q < 0 ? 'sink' : 'same'; break; }
        }
        if (c.q < 0 && ended === 'sink') continue;   // already drawn from the + end
        out.push({ pts, dir });
      }
    }
    lineCache = { key, v: out };
    return out;
  }

  function drawLines() {
    ctx.strokeStyle = ctx.fillStyle = C.ink; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.42;
    for (const { pts, dir } of traceLines()) {
      if (pts.length < 3) continue;
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
      // Chevron a third of the way along, pointing along E.
      const i = Math.min(pts.length - 2, Math.max(1, Math.floor(pts.length / 3), 14));
      const [x1, y1] = pts[i - 1], [x2, y2] = pts[i + 1];
      let ux = (x2 - x1) * dir, uy = (y2 - y1) * dir; const m = Math.hypot(ux, uy) || 1; ux /= m; uy /= m;
      const [px, py] = pts[i];
      ctx.beginPath(); ctx.moveTo(px + ux * 5, py + uy * 5);
      ctx.lineTo(px - ux * 4 - uy * 4, py - uy * 4 + ux * 4); ctx.lineTo(px - ux * 4 + uy * 4, py - uy * 4 - ux * 4); ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Equipotentials by marching squares on a coarse grid of V.
  const LEVELS = [0.004, 0.008, 0.015, 0.025, 0.04];
  function equipPaths() {
    const key = sceneKey();
    if (equipCache.key === key) return equipCache.v;
    const S = 12, nx = Math.ceil(W / S) + 1, ny = Math.ceil(H / S) + 1, g = new Float32Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g[j * nx + i] = vAt(i * S, j * S);
    const levels = [...LEVELS, ...LEVELS.map(v => -v)];
    if (Q.some(c => c.q > 0) && Q.some(c => c.q < 0)) levels.push(0);
    const out = [];
    for (const L of levels) {
      const path = new Path2D();
      for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        const a = g[j * nx + i] - L, b = g[j * nx + i + 1] - L, c = g[(j + 1) * nx + i + 1] - L, d = g[(j + 1) * nx + i] - L;
        const p = [];
        const x0 = i * S, y0 = j * S;
        if ((a > 0) !== (b > 0)) p.push([x0 + S * a / (a - b), y0]);
        if ((b > 0) !== (c > 0)) p.push([x0 + S, y0 + S * b / (b - c)]);
        if ((d > 0) !== (c > 0)) p.push([x0 + S * d / (d - c), y0 + S]);
        if ((a > 0) !== (d > 0)) p.push([x0, y0 + S * a / (a - d)]);
        if (p.length >= 2) { path.moveTo(p[0][0], p[0][1]); path.lineTo(p[1][0], p[1][1]); }
        if (p.length === 4) { path.moveTo(p[2][0], p[2][1]); path.lineTo(p[3][0], p[3][1]); }
      }
      out.push([L, path]);
    }
    equipCache = { key, v: out };
    return out;
  }
  function drawEquip() {
    ctx.lineWidth = 1.3; ctx.setLineDash([3, 3]);
    for (const [L, path] of equipPaths()) {
      ctx.strokeStyle = L > 0 ? C.p : L < 0 ? C.e : C.ink; ctx.globalAlpha = L === 0 ? 0.55 : 0.45;
      ctx.stroke(path);
    }
    ctx.setLineDash([]); ctx.globalAlpha = 1;
  }

  // ---- Drawing ----
  function draw() {
    ctx.clearRect(0, 0, W, H);
    if (!Q.length) return;
    if (equip) drawEquip();
    if (lines) drawLines();
    if (arrows) {
      ctx.strokeStyle = C.muted; ctx.fillStyle = C.muted; ctx.lineWidth = 1.2;
      for (let gx = GRID / 2; gx < W; gx += GRID) for (let gy = GRID / 2; gy < H; gy += GRID) {
        const [ex, ey] = fieldAt(gx, gy), m = Math.hypot(ex, ey);
        if (m < 1e-6) continue;
        // Length grows with log |E| so near and far arrows are both readable.
        const L = Math.max(4, Math.min(18, 6 + 3.2 * Math.log10(m * 1e5)));
        const ux = ex / m, uy = ey / m, x2 = gx + ux * L, y2 = gy + uy * L;
        ctx.globalAlpha = Math.max(0.12, Math.min(0.45, 0.1 + 0.08 * Math.log10(m * 1e6)));
        ctx.beginPath(); ctx.moveTo(gx - ux * L * 0.4, gy - uy * L * 0.4); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - ux * 5 - uy * 3, y2 - uy * 5 + ux * 3); ctx.lineTo(x2 - ux * 5 + uy * 3, y2 - uy * 5 - ux * 3); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (bmarks && Q.some(c => c.free && (c.vx || c.vy))) {
      // ⊙ = B out of the page, ⊗ = into the page; offset half a cell from the E arrows.
      ctx.strokeStyle = ctx.fillStyle = C.ink; ctx.lineWidth = 1.3;
      for (let gx = GRID; gx < W; gx += GRID) for (let gy = GRID; gy < H; gy += GRID) {
        const bz = bAt(gx, gy), m = Math.abs(bz);
        if (m < 3e-4) continue;
        const r = Math.max(2.5, Math.min(8, 6 + 1.8 * Math.log10(m / 0.01)));
        ctx.globalAlpha = Math.max(0.2, Math.min(0.75, 0.45 + 0.15 * Math.log10(m / 0.01)));
        ctx.beginPath(); ctx.arc(gx, gy, r, 0, 7); ctx.stroke();
        if (bz > 0) { ctx.beginPath(); ctx.arc(gx, gy, Math.max(1, r * 0.28), 0, 7); ctx.fill(); }
        else { const k = r * 0.62; ctx.beginPath(); ctx.moveTo(gx - k, gy - k); ctx.lineTo(gx + k, gy + k); ctx.moveTo(gx + k, gy - k); ctx.lineTo(gx - k, gy + k); ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
    }
    const now = performance.now();
    for (const c of Q) {
      const col = c.q > 0 ? C.p : C.e;
      if (c.trail.length > 1) {
        ctx.strokeStyle = col; ctx.lineWidth = 2;
        for (let k = 1; k < c.trail.length; k++) {
          ctx.globalAlpha = k / c.trail.length * 0.5;
          ctx.beginPath(); ctx.moveTo(c.trail[k - 1][0], c.trail[k - 1][1]); ctx.lineTo(c.trail[k][0], c.trail[k][1]); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      if (!c.free) {   // pinned: square "pin" frame
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.strokeRect(c.x - R - 4, c.y - R - 4, 2 * R + 8, 2 * R + 8);
      }
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(c.x, c.y, R, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2; ctx.beginPath();
      ctx.moveTo(c.x - 5, c.y); ctx.lineTo(c.x + 5, c.y);
      if (c.q > 0) { ctx.moveTo(c.x, c.y - 5); ctx.lineTo(c.x, c.y + 5); }
      ctx.stroke();
      if (c.tag && now - c.tagT < 1400) {
        ctx.globalAlpha = 1 - Math.max(0, (now - c.tagT - 900) / 500);
        ctx.font = '13px "DM Mono", monospace'; ctx.fillStyle = C.ink; ctx.textAlign = 'center';
        ctx.fillText(c.tag, c.x, c.y - R - 12);
        ctx.globalAlpha = 1;
      }
    }
    if (vecs && (Q.length > 1 || bext)) {
      for (const c of Q) {
        // Components: F_E = qE from the other charges, F_B = q v × B0 from the
        // uniform field (zero unless the charge is free, moving and B0 is on).
        const [ex, ey] = force(c);
        let bx = 0, by = 0;
        if (bext && c.free) { const w = c.q * bext * B0; bx = -w * c.vy; by = w * c.vx; }
        const nx = ex + bx, ny = ey + by;
        const FE = Math.hypot(ex, ey), FB = Math.hypot(bx, by), FN = Math.hypot(nx, ny);
        // One linear scale per charge, so the arrows' lengths compare honestly.
        // The longest arrow's length grows with log |F| so it stays on screen.
        const M = Math.max(FE, FB, FN);
        if (M > 1e-3) {
          const Lmax = Math.max(18, Math.min(90, 10 + 22 * Math.log10(M / 5))), k = Lmax / M;
          const both = FB * k >= 5 && FE * k >= 5;
          if (FE * k >= 5) arrow(c.x, c.y, ex / FE, ey / FE, R + FE * k, c.q > 0 ? C.p : C.e, false, both ? ['F', 'E'] : 'F', 1);
          if (FB * k >= 5) arrow(c.x, c.y, bx / FB, by / FB, R + FB * k, C.mag, false, ['F', 'B'], -1);
          if (both && FN * k >= 5) arrow(c.x, c.y, nx / FN, ny / FN, R + FN * k, C.ink, false, 'F', 0);
        }
        // Velocity: dashed grey, free charges only.
        const v = Math.hypot(c.vx, c.vy);
        if (c.free && v > 8) arrow(c.x, c.y, c.vx / v, c.vy / v, Math.min(R + 100, R + 14 + v * 0.12), C.muted, true, 'v', -1);
      }
    }
  }

  let last = performance.now();
  function frame(t) {
    const dt = Math.min(0.033, (t - last) / 1000); last = t;
    if (!paused && Q.some(c => c.free)) {
      const N = 8; for (let s = 0; s < N; s++) step(dt / N);
      for (const c of Q) if (c.free) { c.trail.push([c.x, c.y]); if (c.trail.length > TRAIL) c.trail.shift(); }
      const before = Q.length;
      Q = Q.filter(c => !c.free || (c.x > -150 && c.x < W + 150 && c.y > -150 && c.y < H + 150));
      if (Q.length !== before) { flown += before - Q.length; hud(); }
    }
    if (Q.length) draw(); else if (drawn) { ctx.clearRect(0, 0, W, H); }
    drawn = Q.length > 0;
    requestAnimationFrame(frame);
  }
  let drawn = false;
  requestAnimationFrame(frame);

  // ---- Control bar ----
  const bar = document.createElement('div');
  bar.className = 'fbar';
  bar.innerHTML = `
    <button data-a="open" class="fb-toggle" aria-label="Charge sandbox" title="Charge sandbox"><b>±</b></button>
    <div class="fb-body">
      <span class="fb-n"><i class="fe"></i><span id="fbE">0</span></span>
      <span class="fb-n"><i class="fp"></i><span id="fbP">0</span></span>
      <span class="fb-n fb-out" title="Flew off screen">↗ <span id="fbF">0</span></span>
      <span class="fb-tap" aria-label="Tap places">
        <button data-a="qe" aria-label="Tap places electron" title="Tap: electron">−</button><button data-a="qp" aria-label="Tap places proton" title="Tap: proton">+</button><button data-a="free" aria-label="Tap places free charge" title="Tap: free">free</button><button data-a="del" aria-label="Tap removes a charge" title="Tap: remove">del</button>
      </span>
      <button data-a="pause" aria-label="Pause" title="Pause">❚❚</button>
      <button data-a="lines" aria-label="Electric field lines" title="E field lines">E lines</button>
      <button data-a="equip" aria-label="Equipotential lines" title="Equipotentials">V</button>
      <button data-a="arrows" aria-label="Field arrows" title="Field arrows">→E</button>
      <button data-a="vecs" aria-label="Force and velocity vectors" title="F and v vectors">F</button>
      <button data-a="bmarks" aria-label="Magnetic field of moving charges" title="B of moving charges">B</button>
      <button data-a="bext" aria-label="External magnetic field" title="External field B₀">B₀ off</button>
      <button data-a="undo" aria-label="Undo last charge" title="Undo">↶</button>
      <button data-a="clear" aria-label="Clear charges" title="Clear">✕</button>
      <button data-a="help" aria-label="How it works" title="How it works">?</button>
    </div>
    <div class="fb-help" role="region" tabindex="0" aria-label="Charge sandbox help">
      <b>Charge sandbox.</b> Click any bare part of the page (not a panel):
      <ul>
        <li><b>Left click</b>: electron. <b>Right click</b>: proton. Both stay pinned (square frame).</li>
        <li><b>Shift-click</b> empty space: a <b>free</b> charge that moves under the Coulomb force.</li>
        <li><b>Ctrl-click</b> (⌘-click on a Mac) a charge to remove it.</li>
        <li><b>Shift-click a charge</b>: release it or pin it again. Build a setup, then let charges go one at a time.</li>
        <li>On each charge, the arrow in its own color is the <b>electric force F<sub>E</sub> = qE</b> from the other charges (pinned charges too, so you can predict where a charge will go before you release it). With B₀ on, a moving charge also gets a green <b>magnetic force F<sub>B</sub> = qv × B</b>, always at 90° to v, and a dark arrow for the <b>net force F = F<sub>E</sub> + F<sub>B</sub></b>. Each charge's force arrows share one scale, so their lengths compare. The dashed grey <b>v</b> is the velocity.</li>
        <li><b>B</b>: a moving charge makes a magnetic field, B = (μ<sub>0</sub>/4π) q v × r̂ / r². In the plane of the screen it points out (⊙) or into (⊗) the page, flips sign across the line of motion, and is zero straight ahead and behind. Pinned charges make no B.</li>
        <li><b>B₀</b> switches on a uniform field out of (⊙) or into (⊗) the page. Free charges then feel F = qE + qv × B and curl into circles of radius r = mv/|q|B. Electrons and protons curl opposite ways, and the heavier proton makes much bigger, slower circles.</li>
        <li><b>E lines</b>: field lines run from + to − along E = −∇V, the steepest way downhill in potential. They never cross, and they bunch up where E is strong. <b>V</b>: dashed equipotentials (red for V &gt; 0, blue for V &lt; 0, dark for V = 0) always cross field lines at right angles.</li>
        <li>Faint background arrows show the direction of E (the force on a + charge). On touch screens, pick − / + / free above and tap.</li>
      </ul>
      <span class="muted">The tiny magnetic push between the moving charges themselves (about v²/c² of the electric force) is left out. Proton mass is scaled to 30 m<sub>e</sub> (really 1836) so protons visibly move. Forces are softened at very short range.</span>
    </div>`;
  document.body.appendChild(bar);
  const $b = s => bar.querySelector(s);
  // On a phone the open bar and help would cover the page, so start folded
  // to the ± button there until the reader opens it.
  const phone = matchMedia('(max-width: 700px)').matches;
  let open = store.get('open', !phone), help = store.get('help', !phone);
  function hud() {
    bar.classList.toggle('open', open); bar.classList.toggle('help', open && help);
    $b('#fbE').textContent = Q.filter(c => c.q < 0).length;
    $b('#fbP').textContent = Q.filter(c => c.q > 0).length;
    $b('#fbF').textContent = flown;
    $b('[data-a=pause]').textContent = paused ? '▶' : '❚❚';
    $b('[data-a=pause]').setAttribute('aria-label', paused ? 'Play' : 'Pause');
    $b('[data-a=arrows]').setAttribute('aria-pressed', arrows);
    $b('[data-a=vecs]').setAttribute('aria-pressed', vecs);
    $b('[data-a=bmarks]').setAttribute('aria-pressed', bmarks);
    $b('[data-a=bext]').textContent = bext > 0 ? 'B₀ ⊙' : bext < 0 ? 'B₀ ⊗' : 'B₀ off';
    $b('[data-a=bext]').setAttribute('aria-pressed', !!bext);
    $b('[data-a=help]').setAttribute('aria-pressed', help);
    $b('[data-a=qe]').setAttribute('aria-pressed', touchMode.q < 0);
    $b('[data-a=qp]').setAttribute('aria-pressed', touchMode.q > 0);
    $b('[data-a=free]').setAttribute('aria-pressed', touchMode.free);
    $b('[data-a=del]').setAttribute('aria-pressed', touchMode.del);
    $b('[data-a=lines]').setAttribute('aria-pressed', lines);
    $b('[data-a=equip]').setAttribute('aria-pressed', equip);
  }
  bar.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'open') { open = !open; store.set('open', open); }
    else if (a === 'pause') paused = !paused;
    else if (a === 'arrows') { arrows = !arrows; store.set('arrows', arrows); }
    else if (a === 'vecs') { vecs = !vecs; store.set('vecs', vecs); }
    else if (a === 'bmarks') { bmarks = !bmarks; store.set('bmarks', bmarks); }
    else if (a === 'bext') bext = bext === 0 ? 1 : bext === 1 ? -1 : 0;
    else if (a === 'undo') Q.pop();
    else if (a === 'clear') { Q = []; flown = 0; }
    else if (a === 'help') { help = !help; store.set('help', help); }
    else if (a === 'qe') touchMode.q = -1;
    else if (a === 'qp') touchMode.q = +1;
    else if (a === 'free') touchMode.free = !touchMode.free;
    else if (a === 'del') touchMode.del = !touchMode.del;
    else if (a === 'lines') { lines = !lines; store.set('lines', lines); }
    else if (a === 'equip') { equip = !equip; store.set('equip', equip); }
    hud(); draw();
  });
  addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input, select, textarea')) return;
    if (e.key === 'Escape' && Q.length) { Q = []; flown = 0; hud(); draw(); }
  });
  hud();
  // Read-only hook for tests and the console.
  window.P2field = { charges: () => Q.map(c => ({ x: c.x, y: c.y, q: c.q, free: c.free })), step: n => { for (let i = 0; i < n; i++) step(1 / 240); draw(); },
    setB: v => { bext = v; hud(); }, kick: (i, vx, vy) => { Q[i].vx = vx; Q[i].vy = vy; }, bAt };
})();
