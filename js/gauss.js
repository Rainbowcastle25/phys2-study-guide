// Gauss's law sim: pick a charge distribution, drag the Gaussian surface, and
// read off each step of setting up ∮E·dA = Q_enc/ε₀. The physics (solve) is
// pure so tests/gauss.test.js can check it in Node.
(function () {
  'use strict';

  const EPS0 = 8.854e-12;
  const K = 1 / (4 * Math.PI * EPS0);
  const nC = 1e-9, cm = 0.01;

  // surf: sphere (spherical surface), cyl (cylinder around an axis),
  // pill (pillbox through a sheet), pillc (pillbox, one cap inside a conductor).
  const MODELS = {
    point: { name: 'Point charge', surf: 'sphere', sym: 'q', unit: 'nC', pool: [1, 2, 3, 4, 5, 6, 8] },
    ball: { name: 'Insulating sphere', surf: 'sphere', sym: 'Q', unit: 'nC', hasR: true, pool: [2, 4, 5, 6, 8, 10] },
    shell: { name: 'Conducting sphere', surf: 'sphere', sym: 'Q', unit: 'nC', hasR: true, pool: [2, 4, 5, 6, 8, 10] },
    line: { name: 'Line charge', surf: 'cyl', sym: 'λ', unit: 'nC/m', pool: [1, 2, 3, 4, 5, 6] },
    rod: { name: 'Insulating cylinder', surf: 'cyl', sym: 'λ', unit: 'nC/m', hasR: true, pool: [1, 2, 3, 4, 5, 6] },
    tube: { name: 'Conducting cylinder', surf: 'cyl', sym: 'λ', unit: 'nC/m', hasR: true, pool: [1, 2, 3, 4, 5, 6] },
    sheet: { name: 'Insulating sheet', surf: 'pill', sym: 'σ', unit: 'nC/m²', pool: [1, 2, 3, 4, 5, 8] },
    cond: { name: 'Conductor surface', surf: 'pillc', sym: 'σ', unit: 'nC/m²', pool: [1, 2, 3, 4, 5, 8] }
  };
  const R_POOL = [6, 8, 10, 12, 15];
  // What the page offers: a shape, and for some shapes a material.
  // Insulator: charge spread through the volume. Conductor: all of it on the
  // surface and E = 0 inside the metal.
  const SHAPES = {
    point: { name: 'Point charge', ins: 'point' },
    sphere: { name: 'Sphere', ins: 'ball', cond: 'shell' },
    line: { name: 'Line charge', ins: 'line' },
    cyl: { name: 'Cylinder', ins: 'rod', cond: 'tube' },
    plane: { name: 'Plane', ins: 'sheet', cond: 'cond' }
  };

  // q: signed charge (nC, nC/m or nC/m²); R, r in cm.
  // Returns enc (C, C/m or C/m² of the surface), E (signed outward component, N/C).
  function solve(key, q, R, r) {
    const Q = q * nC, Rm = R * cm, rm = r * cm;
    const inside = !!MODELS[key].hasR && r < R;
    let enc, E;
    switch (key) {
      case 'point': enc = Q; E = K * Q / (rm * rm); break;
      case 'ball': enc = inside ? Q * (rm / Rm) ** 3 : Q; E = K * enc / (rm * rm); break;
      case 'shell': enc = inside ? 0 : Q; E = K * enc / (rm * rm); break;
      case 'line': enc = Q; E = Q / (2 * Math.PI * EPS0 * rm); break;
      case 'rod': enc = inside ? Q * (rm / Rm) ** 2 : Q; E = enc / (2 * Math.PI * EPS0 * rm); break;
      case 'tube': enc = inside ? 0 : Q; E = enc / (2 * Math.PI * EPS0 * rm); break;
      case 'sheet': enc = Q; E = Q / (2 * EPS0); break;
      case 'cond': enc = Q; E = Q / EPS0; break;
      default: throw new Error('unknown model ' + key);
    }
    return { inside, enc, E };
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
  const qenc = `${i('Q')}<sub>enc</sub>`;
  const frac = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
  const SURF = {
    sphere: {
      sym: `radial, same |${i('E')}| at same ${i('r')}`,
      surf: `sphere, radius ${i('r')}`,
      flux: `${i('E')}(4π${i('r')}²)`,
      fluxFull: `${i('E')}∮d${i('A')} = ${i('E')}(4π${i('r')}²)`
    },
    cyl: {
      sym: `radial from the axis, same |${i('E')}| at same ${i('r')}`,
      surf: `cylinder, radius ${i('r')}, length ${i('L')}`,
      flux: `${i('E')}(2π${i('rL')})`,
      fluxFull: `${i('E')}(2π${i('rL')}) <span class="z">+ 0 + 0</span>`
    },
    pill: {
      sym: `⊥ sheet, same |${i('E')}| both sides`,
      surf: `pillbox, cap area ${i('A')}`,
      flux: `2${i('EA')}`,
      fluxFull: `${i('EA')} + ${i('EA')} <span class="z">+ 0</span> = 2${i('EA')}`
    },
    pillc: {
      sym: `⊥ surface, ${i('E')} = 0 in the metal`,
      surf: `pillbox, one cap inside`,
      flux: `${i('EA')}`,
      fluxFull: `${i('EA')} <span class="z">+ 0 + 0</span>`
    }
  };
  const ENC = {
    point: () => i('q'),
    ball: inn => inn ? `${i('Q')} ${frac(i('r') + '³', i('R') + '³')}` : i('Q'),
    shell: inn => inn ? '0' : i('Q'),
    line: () => `λ${i('L')}`,
    rod: inn => inn ? `λ${i('L')} ${frac(i('r') + '²', i('R') + '²')}` : `λ${i('L')}`,
    tube: inn => inn ? '0' : `λ${i('L')}`,
    sheet: () => `σ${i('A')}`,
    cond: () => `σ${i('A')}`
  };
  const RESULT = {
    point: () => frac(i('q'), `4π${e0}${i('r')}²`),
    ball: inn => inn ? frac(i('Qr'), `4π${e0}${i('R')}³`) : frac(i('Q'), `4π${e0}${i('r')}²`),
    shell: inn => inn ? '0' : frac(i('Q'), `4π${e0}${i('r')}²`),
    line: () => frac('λ', `2π${e0}${i('r')}`),
    rod: inn => inn ? frac(`λ${i('r')}`, `2π${e0}${i('R')}²`) : frac('λ', `2π${e0}${i('r')}`),
    tube: inn => inn ? '0' : frac('λ', `2π${e0}${i('r')}`),
    sheet: () => frac('σ', `2${e0}`),
    cond: () => frac('σ', e0)
  };

  function steps(key, res) {
    const m = MODELS[key], s = SURF[m.surf], inn = res.inside;
    const where = m.hasR ? `<span class="tagr">${i('r')} ${inn ? '<' : '≥'} ${i('R')}</span>` : '';
    const dir = res.E === 0 ? '' : res.E > 0 ? ' <span class="z">(outward)</span>' : ' <span class="z">(inward)</span>';
    return [
      ['Symmetry', `<b>E</b> ${s.sym}`],
      ['Surface', s.surf],
      ['Flux', `∮<b>E</b>·d<b>A</b> = ${s.fluxFull}`],
      [`${qenc}`, `${qenc} = ${ENC[key](inn)} ${where}`],
      ['Gauss', `${s.flux} = ${frac(qenc, e0)}`],
      [`${i('E')}`, RESULT[key](inn) === '0' ? `${i('E')} = <b>0</b>` : `${i('E')} = ${RESULT[key](inn)} = <b>${fmt(res.E)}</b> N/C${dir}`]
    ];
  }

  const api = { MODELS, SHAPES, R_POOL, solve, steps, fmt, EPS0, K };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  if (typeof document === 'undefined') return;

  // ---- page ----
  const $ = s => document.querySelector(s);
  const svg = $('#gSvg'), chart = $('#gChart');
  const SC = 6;                  // px per cm
  const CX = 320, CY = 200;
  const R_MIN = 2, R_MAX = 30;

  const st = { shape: 'sphere', mat: 'ins', key: 'ball', q: 4, R: 10, r: 14, hide: false, shown: 0 };
  const keyFor = (shape, mat) => SHAPES[shape][mat] || SHAPES[shape].ins;
  const pick = a => a[Math.floor(Math.random() * a.length)];

  const sel = $('#gType');
  sel.innerHTML = Object.entries(SHAPES).map(([k, m]) => `<option value="${k}">${m.name}</option>`).join('');
  sel.value = st.shape;

  const arrow = (x1, y1, x2, y2, cls = 'g-e') => {
    const a = Math.atan2(y2 - y1, x2 - x1), h = 8, w = 4.5;
    const bx = x2 - h * Math.cos(a), by = y2 - h * Math.sin(a);
    return `<g class="${cls}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}"/>` +
      `<path d="M${x2} ${y2}L${bx - w * Math.sin(a)} ${by + w * Math.cos(a)}L${bx + w * Math.sin(a)} ${by - w * Math.cos(a)}Z"/></g>`;
  };
  const sign = (x, y, pos) => `<text class="g-sign ${pos ? 'p' : 'm'}" x="${x}" y="${y}">${pos ? '+' : '−'}</text>`;
  const txt = (x, y, s, cls = 'g-lbl') => `<text class="${cls}" x="${x}" y="${y}">${s}</text>`;

  function drawSphere(m, res) {
    const pos = st.q > 0, rs = st.r * SC, Rs = st.R * SC, c = pos ? 'p' : 'm';
    let o = '';
    if (st.key === 'point') {
      o += `<circle class="g-q ${c}" cx="${CX}" cy="${CY}" r="11"/>` + `<text class="g-qs" x="${CX}" y="${CY + 5}">${pos ? '+' : '−'}</text>`;
    } else if (st.key === 'ball') {
      o += `<circle class="g-body ${c}" cx="${CX}" cy="${CY}" r="${Rs}"/>`;
      for (let k = 0; k < 9; k++) {
        const a = k * 2.4, d = Rs * Math.sqrt((k + 0.5) / 9) * 0.85;
        o += sign(CX + d * Math.cos(a), CY + d * Math.sin(a) + 5, pos);
      }
    } else {
      // conductor: bare metal inside, every charge on the surface
      o += `<circle class="g-metal" cx="${CX}" cy="${CY}" r="${Rs}"/>` + `<circle class="g-ring ${c}" cx="${CX}" cy="${CY}" r="${Rs}"/>`;
      const n = Math.max(8, Math.round(Rs / 6));
      for (let k = 0; k < n; k++) {
        const a = (k + 0.5) * 2 * Math.PI / n;
        o += sign(CX + (Rs - 9) * Math.cos(a), CY + (Rs - 9) * Math.sin(a) + 5, pos);
      }
      // label the field-free metal where the Gaussian sphere leaves room
      const ly = rs < Rs * 0.4 ? CY + Rs * 0.62 : rs > Rs ? CY + 6 : null;
      if (Rs > 50 && ly !== null) o += txt(CX - 22, ly, 'E = 0', 'g-lbl it sm');
    }
    if (m.hasR) o += txt(CX + Rs * 0.71 + 6, CY + Rs * 0.71 + 14, 'R', 'g-lbl it');
    // Gaussian sphere
    o += `<circle class="g-surf" cx="${CX}" cy="${CY}" r="${rs}"/>` +
      `<ellipse class="g-eq" cx="${CX}" cy="${CY}" rx="${rs}" ry="${rs * 0.28}"/>`;
    o += `<line class="g-rline" x1="${CX}" y1="${CY}" x2="${CX + rs * 0.87}" y2="${CY - rs * 0.5}"/>` +
      txt(CX + rs * 0.45 - 4, CY - rs * 0.25 - 8, 'r', 'g-lbl it acc');
    if (res.E !== 0) for (let k = 0; k < 8; k++) {
      const a = (k + 0.5) * Math.PI / 4, ca = Math.cos(a), sa = Math.sin(a), L = 30;
      const x1 = CX + rs * ca, y1 = CY + rs * sa, x2 = CX + (rs + L) * ca, y2 = CY + (rs + L) * sa;
      o += res.E > 0 ? arrow(x1, y1, x2, y2) : arrow(x2, y2, x1, y1);
    }
    return o;
  }

  function drawCyl(m, res) {
    const pos = st.q > 0, rs = st.r * SC, Rs = st.R * SC, c = pos ? 'p' : 'm';
    const xL = 200, xR = 440, rx = Math.max(6, rs * 0.26);
    let o = '';
    if (st.key === 'line') {
      o += `<line class="g-line ${c}" x1="20" y1="${CY}" x2="620" y2="${CY}"/>`;
      for (let x = 50; x < 620; x += 60) o += sign(x, CY - 9, pos);
    } else if (st.key === 'rod') {
      o += `<rect class="g-body ${c}" x="20" y="${CY - Rs}" width="600" height="${2 * Rs}"/>`;
      for (let x = 50; x < 620; x += 60) o += sign(x, CY + 5 + (x % 120 ? -Rs / 3 : Rs / 3), pos);
      o += txt(28, CY - Rs - 8, 'R', 'g-lbl it');
    } else {
      o += `<rect class="g-metal" x="20" y="${CY - Rs}" width="600" height="${2 * Rs}"/>` +
        `<path class="g-ring ${c}" d="M20 ${CY - Rs}H620M20 ${CY + Rs}H620"/>`;
      for (let x = 50; x < 620; x += 40) o += sign(x, CY - Rs + 14, pos) + sign(x, CY + Rs - 4, pos);
      o += txt(28, CY - Rs - 8, 'R', 'g-lbl it');
      if (Rs > 40) o += txt(40, CY + 6, 'E = 0', 'g-lbl it sm');
    }
    // Gaussian cylinder: side carries flux, caps carry none
    o += `<rect class="g-fill" x="${xL}" y="${CY - rs}" width="${xR - xL}" height="${2 * rs}"/>` +
      `<path class="g-surf" d="M${xL} ${CY - rs}H${xR}M${xL} ${CY + rs}H${xR}"/>` +
      `<ellipse class="g-cap" cx="${xL}" cy="${CY}" rx="${rx}" ry="${rs}"/>` +
      `<ellipse class="g-cap" cx="${xR}" cy="${CY}" rx="${rx}" ry="${rs}"/>` +
      txt(xL - rx - 14, CY - rs * 0.6, '0', 'g-zero') + txt(xR + rx + 4, CY - rs * 0.6, '0', 'g-zero');
    o += `<line class="g-rline" x1="${CX}" y1="${CY}" x2="${CX}" y2="${CY - rs}"/>` + txt(CX + 6, CY - rs / 2 + 5, 'r', 'g-lbl it acc');
    o += `<path class="g-dim" d="M${xL} ${CY + rs + 18}H${xR}M${xL} ${CY + rs + 12}v12M${xR} ${CY + rs + 12}v12"/>` +
      txt(CX - 4, Math.min(CY + rs + 36, 396), 'L', 'g-lbl it');
    if (res.E !== 0) for (const x of [235, 290, 350, 405]) for (const s of [-1, 1]) {
      const y1 = CY + s * rs, y2 = CY + s * (rs + Math.min(28, CY - 4 - rs));
      o += res.E > 0 ? arrow(x, y1, x, y2) : arrow(x, y2, x, y1);
    }
    return o;
  }

  function drawPill(m, res) {
    const pos = st.q > 0, ds = st.r * SC, c = pos ? 'p' : 'm', ry = 55, rx = 16;
    const cond = st.key === 'cond';
    const x0 = cond ? CX - 40 : CX - ds, x1 = CX + ds;
    let o = '';
    if (cond) {
      o += `<rect class="g-metal" x="20" y="20" width="${CX - 20}" height="360"/>`;
      for (let y = 40; y < 380; y += 34) o += sign(CX - 9, y + 5, pos);
      o += txt(40, 50, 'E = 0', 'g-lbl it');
    } else {
      o += `<rect class="g-body ${c}" x="${CX - 5}" y="20" width="10" height="360"/>`;
      for (let y = 40; y < 380; y += 34) o += sign(CX + 14, y + 5, pos);
    }
    o += `<rect class="g-fill" x="${x0}" y="${CY - ry}" width="${x1 - x0}" height="${2 * ry}"/>` +
      `<path class="g-cap" d="M${x0} ${CY - ry}H${x1}M${x0} ${CY + ry}H${x1}"/>` +
      txt((x0 + x1) / 2 + (cond ? 22 : 30), CY - ry - 8, '0', 'g-zero');
    o += `<ellipse class="${cond ? 'g-cap' : 'g-surf'}" cx="${x0}" cy="${CY}" rx="${rx}" ry="${ry}"/>` +
      `<ellipse class="g-surf" cx="${x1}" cy="${CY}" rx="${rx}" ry="${ry}"/>`;
    if (cond) o += txt(x0 - 6, CY + ry + 22, '0', 'g-zero');
    o += txt(x1 + rx + 4, CY + ry + 18, 'A', 'g-lbl it');
    o += `<path class="g-dim" d="M${CX} ${CY + ry + 34}H${x1}M${x1} ${CY + ry + 28}v12"/>` +
      txt((CX + x1) / 2 - 4, CY + ry + 54, 'x', 'g-lbl it acc');
    if (res.E !== 0) for (const dy of [-30, 0, 30]) {
      const caps = cond ? [1] : [-1, 1];
      for (const s of caps) {
        const xa = s > 0 ? x1 : x0, xb = xa + s * 34;
        o += res.E > 0 ? arrow(xa, CY + dy, xb, CY + dy) : arrow(xb, CY + dy, xa, CY + dy);
      }
    }
    return o;
  }

  function drawChart(m, res) {
    const W = 600, H = 150, pl = 8, pb = 22, pt = 10;
    const xs = [], n = 140;
    for (let k = 0; k <= n; k++) xs.push(R_MIN + (R_MAX - R_MIN) * k / n);
    // the other material for the same shape, drawn dashed for comparison
    const sh = SHAPES[st.shape], other = sh.cond ? (st.mat === 'cond' ? sh.ins : sh.cond) : null;
    const curve = key => xs.map(r => [r, Math.abs(solve(key, st.q, st.R, r).E)]);
    const mine = curve(st.key), ghost = other ? curve(other) : [];
    const ymax = Math.max(...mine.map(p => p[1]), ...ghost.map(p => p[1])) * 1.12 || 1;
    const X = r => pl + (W - pl - 8) * r / R_MAX, Y = v => pt + (H - pt - pb) * (1 - v / ymax);
    // conductors jump at r = R: split the curve there
    const path = (pts, key, cls) => {
      const jump = key === 'shell' || key === 'tube';
      const segs = jump ? [pts.filter(([r]) => r < st.R), pts.filter(([r]) => r >= st.R)] : [pts];
      return segs.filter(g => g.length).map(g =>
        `<path class="${cls}" d="${g.map(([r, v], k) => `${k ? 'L' : 'M'}${X(r).toFixed(1)} ${Y(v).toFixed(1)}`).join('')}"/>`).join('');
    };
    let o = `<path class="c-ax" d="M${X(0)} ${pt}V${H - pb}H${W - 4}"/>`;
    if (m.hasR) o += `<path class="c-R" d="M${X(st.R)} ${pt}V${H - pb}"/>` + `<text class="c-t it" x="${X(st.R) + 4}" y="${pt + 12}">R</text>`;
    if (other) {
      o += `<g class="c-key"><path class="c-line" d="M${W - 150} ${pt + 6}h22"/><text x="${W - 122}" y="${pt + 10}">${st.mat === 'cond' ? 'conductor' : 'insulator'}</text>` +
        `<path class="c-line ghost" d="M${W - 150} ${pt + 24}h22"/><text x="${W - 122}" y="${pt + 28}">${st.mat === 'cond' ? 'insulator' : 'conductor'}</text></g>`;
    }
    o += path(mine, st.key, 'c-line') + (other ? path(ghost, other, 'c-line ghost') : '');
    const v = Math.abs(res.E);
    o += `<path class="c-R now" d="M${X(st.r)} ${pt}V${H - pb}"/><circle class="c-dot" cx="${X(st.r)}" cy="${Y(v)}" r="5"/>`;
    const lx = m.surf.startsWith('pill') ? 'x' : 'r';
    o += `<text class="c-t it" x="${W - 14}" y="${H - pb - 6}">${lx}</text><text class="c-t it" x="${pl + 6}" y="${pt + 12}">|E|</text>`;
    for (const t of [0, 10, 20, 30]) o += `<text class="c-t" x="${X(t) - (t ? 8 : 0)}" y="${H - 6}">${t}</text>`;
    chart.innerHTML = o;
  }

  function render() {
    // a Gaussian sphere never sits exactly on the charged shell (E jumps there):
    // step past it in the direction the surface was moving
    if ((st.key === 'shell' || st.key === 'tube') && st.r === st.R) st.r = st.prev > st.R ? st.R - 0.5 : st.R + 0.5;
    st.prev = st.r;
    const m = MODELS[st.key], res = solve(st.key, st.q, st.R, st.r);
    const draw = { sphere: drawSphere, cyl: drawCyl, pill: drawPill, pillc: drawPill }[m.surf];
    svg.innerHTML = draw(m, res);
    drawChart(m, res);

    // config figures
    const sg = st.q > 0 ? '+' : '−';
    $('#gVals').innerHTML = `<span><i>${m.sym}</i> = ${sg}${Math.abs(st.q)} ${m.unit}</span>` +
      (m.hasR ? `<span><i>R</i> = ${st.R} cm</span>` : '');
    $('#gMat').hidden = !SHAPES[st.shape].cond;
    $('#gMat [data-m=ins]').title = st.shape === 'plane' ? 'Thin charged sheet' : 'Charge spread through the volume';
    document.querySelectorAll('#gMat button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === st.mat)));
    document.querySelectorAll('#gSign button').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.s === '+') === (st.q > 0))));

    // slider + readouts
    const lx = m.surf.startsWith('pill') ? 'x' : 'r';
    $('#gRLbl').innerHTML = `<i>${lx}</i>`;
    $('#gR').value = st.r;
    $('#gROut').textContent = `${st.r} cm`;
    const per = { sphere: '', cyl: '/<i>L</i>', pill: '/<i>A</i>', pillc: '/<i>A</i>' }[m.surf];
    const encU = { sphere: 'C', cyl: 'C/m', pill: 'C/m²', pillc: 'C/m²' }[m.surf];
    $('#roR').innerHTML = `<span class="k"><i>${lx}</i></span><span class="v">${st.r} cm</span>`;
    $('#roQ').innerHTML = `<span class="k"><i>Q</i><sub>enc</sub>${per}</span><span class="v"><span>${fmt(res.enc)}</span> <small>${encU}</small></span>`;
    const fluxU = { sphere: 'N·m²/C', cyl: 'N·m/C', pill: 'N/C', pillc: 'N/C' }[m.surf];
    $('#roF').innerHTML = `<span class="k">Φ<sub>E</sub>${per}</span><span class="v"><span>${fmt(res.enc / EPS0)}</span> <small>${fluxU}</small></span>`;
    $('#roE').innerHTML = `<span class="k"><i>E</i></span><span class="v"><span>${fmt(Math.abs(res.E))}</span> <small>N/C</small></span>`;

    // steps
    const rows = steps(st.key, res);
    $('#gSteps').innerHTML = rows.map(([k, v], n) => {
      const hidden = st.hide && n >= st.shown;
      return `<li class="${hidden ? 'hid' : ''}"${hidden ? ` tabindex="0" role="button" aria-label="Reveal step ${n + 1}" title="Reveal"` : ''} data-n="${n}">` +
        `<span class="sk">${k}</span><span class="sv">${v}</span></li>`;
    }).join('');
    $('#gHide').setAttribute('aria-pressed', String(st.hide));
  }

  // A random problem: shape, material, sign, size and where the surface sits.
  function newNumbers() {
    const shapes = Object.keys(SHAPES).filter(k => k !== st.shape || Math.random() < 0.2);
    st.shape = pick(shapes);
    st.mat = Math.random() < 0.5 ? 'ins' : 'cond';
    st.key = keyFor(st.shape, st.mat);
    sel.value = st.shape;
    const m = MODELS[st.key];
    st.q = pick(m.pool) * (Math.random() < 0.7 ? 1 : -1);
    st.R = pick(R_POOL);
    st.r = Math.round((R_MIN + Math.random() * (R_MAX - 6)) * 2) / 2;
    st.shown = 0;
    render();
  }

  const setKey = () => { st.key = keyFor(st.shape, st.mat); st.shown = 0; render(); };
  sel.addEventListener('change', () => { st.shape = sel.value; st.key = keyFor(st.shape, st.mat); st.q = Math.sign(st.q) * pick(MODELS[st.key].pool); setKey(); });
  $('#gMat').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { st.mat = b.dataset.m; setKey(); } });
  $('#gNew').addEventListener('click', newNumbers);
  $('#gSign').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    st.q = Math.abs(st.q) * (b.dataset.s === '+' ? 1 : -1); render();
  });
  $('#gHide').addEventListener('click', () => { st.hide = !st.hide; st.shown = 0; render(); });
  $('#gR').addEventListener('input', e => { st.r = +e.target.value; render(); });
  const reveal = li => { if (li && li.classList.contains('hid')) { st.shown = Math.max(st.shown, +li.dataset.n + 1); render(); } };
  $('#gSteps').addEventListener('click', e => reveal(e.target.closest('li')));
  $('#gSteps').addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(e.target.closest('li')); const nx = $('#gSteps li.hid'); if (nx) nx.focus(); }
  });

  // drag the surface on the drawing
  let drag = false;
  const toR = e => {
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    const surf = MODELS[st.key].surf;
    const d = surf === 'sphere' ? Math.hypot(p.x - CX, p.y - CY) : surf === 'cyl' || surf === 'pill' ? Math.abs(surf === 'cyl' ? p.y - CY : p.x - CX) : p.x - CX;
    const raw = Math.min(R_MAX, Math.max(R_MIN, Math.round(d / SC * 2) / 2));
    const onSurface = (st.key === 'shell' || st.key === 'tube') && raw === st.R;
    const repeat = onSurface && st.lastDrag === raw;
    st.lastDrag = raw;
    if (repeat) return;                // still on the surface: keep the side we picked
    st.r = raw;
    render();
  };
  svg.addEventListener('pointerdown', e => { drag = true; svg.setPointerCapture(e.pointerId); toR(e); });
  svg.addEventListener('pointermove', e => { if (drag) toR(e); });
  svg.addEventListener('pointerup', () => { drag = false; });
  svg.addEventListener('pointercancel', () => { drag = false; });

  render();
})();
