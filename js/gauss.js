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
    cond: { name: 'Conductor surface', surf: 'pillc', sym: 'σ', unit: 'nC/m²', pool: [1, 2, 3, 4, 5, 8] },
    // hard mode: nonuniform charge density, Q_enc needs an integral
    sr: { name: 'Sphere, ρ = ρ₀r/R', surf: 'sphere', sym: 'ρ<sub>0</sub>', unit: 'μC/m³', hasR: true, hard: true, scale: 1e-6, pool: [1, 2, 3, 4, 5] },
    sd: { name: 'Sphere, ρ = ρ₀(1 − r/R)', surf: 'sphere', sym: 'ρ<sub>0</sub>', unit: 'μC/m³', hasR: true, hard: true, scale: 1e-6, pool: [1, 2, 3, 4, 5] },
    sa: { name: 'Sphere, ρ = A/r', surf: 'sphere', sym: 'A', unit: 'nC/m²', hasR: true, hard: true, scale: 1e-9, pool: [2, 4, 5, 8, 10] },
    cr: { name: 'Cylinder, ρ = ρ₀r/R', surf: 'cyl', sym: 'ρ<sub>0</sub>', unit: 'μC/m³', hasR: true, hard: true, scale: 1e-6, pool: [1, 2, 3, 4, 5] }
  };
  const HARD_KEYS = Object.keys(MODELS).filter(k => MODELS[k].hard);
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
    const Q = q * (MODELS[key].scale || nC), Rm = R * cm, rm = r * cm;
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
      // Q here is ρ₀ (C/m³) or A (C/m²); enc integrates ρ over the enclosed volume
      case 'sr': enc = inside ? Math.PI * Q * rm ** 4 / Rm : Math.PI * Q * Rm ** 3; E = K * enc / (rm * rm); break;
      case 'sd': { const x = inside ? rm : Rm; enc = 4 * Math.PI * Q * (x ** 3 / 3 - x ** 4 / (4 * Rm)); E = K * enc / (rm * rm); break; }
      case 'sa': enc = 2 * Math.PI * Q * (inside ? rm * rm : Rm * Rm); E = K * enc / (rm * rm); break;
      case 'cr': enc = 2 * Math.PI * Q * (inside ? rm ** 3 / (3 * Rm) : Rm * Rm / 3); E = enc / (2 * Math.PI * EPS0 * rm); break;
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
    cond: () => `σ${i('A')}`,
    sr: inn => HARD.sr.enc(inn)[0], sd: inn => HARD.sd.enc(inn)[0], sa: inn => HARD.sa.enc(inn)[0], cr: inn => HARD.cr.enc(inn)[0]
  };
  const RESULT = {
    point: () => frac(i('q'), `4π${e0}${i('r')}²`),
    ball: inn => inn ? frac(i('Qr'), `4π${e0}${i('R')}³`) : frac(i('Q'), `4π${e0}${i('r')}²`),
    shell: inn => inn ? '0' : frac(i('Q'), `4π${e0}${i('r')}²`),
    line: () => frac('λ', `2π${e0}${i('r')}`),
    rod: inn => inn ? frac(`λ${i('r')}`, `2π${e0}${i('R')}²`) : frac('λ', `2π${e0}${i('r')}`),
    tube: inn => inn ? '0' : frac('λ', `2π${e0}${i('r')}`),
    sheet: () => frac('σ', `2${e0}`),
    cond: () => frac('σ', e0),
    sr: inn => HARD.sr.E(inn)[0][0], sd: inn => HARD.sd.E(inn)[0][0], sa: inn => HARD.sa.E(inn)[0][0], cr: inn => HARD.cr.E(inn)[0][0]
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

  // ---- quiz mode: a word problem, then one multiple-choice question per step ----
  const sgn = q => (q > 0 ? '+' : '−') + Math.abs(q);
  const P = 'point <b>P</b>';
  function problem(key, q, R, r) {
    const v = sgn(q);
    return {
      point: `A point charge ${i('q')} = ${v} nC sits alone in empty space. Find the electric field at ${P}, ${r} cm from the charge.`,
      ball: `A solid insulating sphere of radius ${i('R')} = ${R} cm carries a total charge ${i('Q')} = ${v} nC spread evenly through its volume. Find the electric field at ${P}, ${r} cm from the center.`,
      shell: `A solid conducting sphere of radius ${i('R')} = ${R} cm carries a net charge ${i('Q')} = ${v} nC and is in electrostatic equilibrium. Find the electric field at ${P}, ${r} cm from the center.`,
      line: `A very long, thin straight wire carries a uniform charge per unit length λ = ${v} nC/m. Find the electric field at ${P}, ${r} cm from the wire.`,
      rod: `A very long solid insulating cylinder of radius ${i('R')} = ${R} cm has charge spread evenly through its volume, λ = ${v} nC per meter of length. Find the electric field at ${P}, ${r} cm from the axis.`,
      tube: `A very long conducting cylinder of radius ${i('R')} = ${R} cm carries a net charge λ = ${v} nC per meter of length and is in electrostatic equilibrium. Find the electric field at ${P}, ${r} cm from the axis.`,
      sheet: `A very large, thin nonconducting sheet carries a uniform surface charge density σ = ${v} nC/m². Find the electric field at ${P}, ${r} cm from the sheet.`,
      sr: `A solid nonconducting sphere of radius ${i('R')} = ${R} cm has a charge density that ${HARD.sr.desc}: ρ(${i('r')}) = ${HARD.sr.rho(i('r'))}, with ${r0} = ${v}&nbsp;μC/m³. Find the electric field at ${P}, ${r} cm from the center.`,
      sd: `A solid nonconducting sphere of radius ${i('R')} = ${R} cm has a charge density that ${HARD.sd.desc}: ρ(${i('r')}) = ${HARD.sd.rho(i('r'))}, with ${r0} = ${v}&nbsp;μC/m³. Find the electric field at ${P}, ${r} cm from the center.`,
      sa: `A solid nonconducting sphere of radius ${i('R')} = ${R} cm has a charge density that ${HARD.sa.desc}: ρ(${i('r')}) = ${HARD.sa.rho(i('r'))}, with ${Ai} = ${v}&nbsp;nC/m². Find the electric field at ${P}, ${r} cm from the center.`,
      cr: `A very long solid nonconducting cylinder of radius ${i('R')} = ${R} cm has a charge density that ${HARD.cr.desc}: ρ(${i('r')}) = ${HARD.cr.rho(i('r'))}, with ${r0} = ${v}&nbsp;μC/m³. Find the electric field at ${P}, ${r} cm from the axis.`,
      cond: `A large, thick conducting plate has a uniform surface charge density σ = ${v} nC/m² on its flat face. Find the electric field at ${P}, ${r} cm outside that face.`
    }[key];
  }

  // E formulas: html and |value| in SI (Q in C, C/m or C/m²; R, r in m).
  function formulas(s) {
    const l = 'λ', tw = `2π${e0}`;
    return {
      kr2: { h: frac(i('k' + s), i('r') + '²'), v: (Q, R, r) => K * Q / (r * r) },
      kr1: { h: frac(i('k' + s), i('r')), v: (Q, R, r) => K * Q / r },
      k4pi: { h: frac(i('k' + s), `4π${i('r')}²`), v: (Q, R, r) => K * Q / (4 * Math.PI * r * r) },
      kin: { h: frac(i('k' + s + 'r'), i('R') + '³'), v: (Q, R, r) => K * Q * r / R ** 3 },
      kR2: { h: frac(i('k' + s), i('R') + '²'), v: (Q, R) => K * Q / (R * R) },
      l1: { h: frac(l, tw + i('r')), v: (Q, R, r) => Q / (2 * Math.PI * EPS0 * r) },
      l2: { h: frac(l, tw + i('r') + '²'), v: (Q, R, r) => Q / (2 * Math.PI * EPS0 * r * r) },
      l4: { h: frac(l, `4π${e0}${i('r')}`), v: (Q, R, r) => Q / (4 * Math.PI * EPS0 * r) },
      lin: { h: frac(l + i('r'), tw + i('R') + '²'), v: (Q, R, r) => Q * r / (2 * Math.PI * EPS0 * R * R) },
      lR: { h: frac(l, tw + i('R')), v: (Q, R) => Q / (2 * Math.PI * EPS0 * R) },
      s2: { h: frac('σ', '2' + e0), v: Q => Q / (2 * EPS0) },
      s1: { h: frac('σ', e0), v: Q => Q / EPS0 },
      s21: { h: frac('2σ', e0), v: Q => 2 * Q / EPS0 },
      zero: { h: '0', v: () => 0 }
    };
  }
  // [correct, wrong, wrong, wrong] for each model, inside / outside r = R
  const E_SET = {
    point: () => ['kr2', 'kr1', 'k4pi', 'zero'],
    ball: inn => inn ? ['kin', 'kr2', 'kR2', 'zero'] : ['kr2', 'kin', 'kR2', 'zero'],
    shell: inn => inn ? ['zero', 'kr2', 'kR2', 'kin'] : ['kr2', 'zero', 'kR2', 'kin'],
    line: () => ['l1', 'l2', 'l4', 'zero'],
    rod: inn => inn ? ['lin', 'l1', 'lR', 'zero'] : ['l1', 'lin', 'lR', 'zero'],
    tube: inn => inn ? ['zero', 'l1', 'lR', 'lin'] : ['l1', 'zero', 'lR', 'lin'],
    sheet: () => ['s2', 's1', 's21', 'zero'],
    cond: () => ['s1', 's2', 's21', 'zero']
  };
  const fr = (a, b) => frac(a, b);
  const ENC_SET = {
    point: () => [i('q'), '0', fr(i('q'), '2'), '2' + i('q')],
    ball: inn => inn ? [`${i('Q')} ${fr(i('r') + '³', i('R') + '³')}`, i('Q'), `${i('Q')} ${fr(i('r') + '²', i('R') + '²')}`, '0']
      : [i('Q'), `${i('Q')} ${fr(i('r') + '³', i('R') + '³')}`, `${i('Q')} ${fr(i('R') + '³', i('r') + '³')}`, '0'],
    shell: inn => inn ? ['0', i('Q'), `${i('Q')} ${fr(i('r') + '³', i('R') + '³')}`, fr(i('Q'), '2')]
      : [i('Q'), '0', `${i('Q')} ${fr(i('r') + '³', i('R') + '³')}`, fr(i('Q'), '2')],
    line: () => [`λ${i('L')}`, 'λ', `λ(2π${i('rL')})`, '0'],
    rod: inn => inn ? [`λ${i('L')} ${fr(i('r') + '²', i('R') + '²')}`, `λ${i('L')}`, `λ${i('L')} ${fr(i('r') + '³', i('R') + '³')}`, '0']
      : [`λ${i('L')}`, `λ${i('L')} ${fr(i('r') + '²', i('R') + '²')}`, 'λ', '0'],
    tube: inn => inn ? ['0', `λ${i('L')}`, `λ${i('L')} ${fr(i('r') + '²', i('R') + '²')}`, 'λ']
      : [`λ${i('L')}`, '0', `λ${i('L')} ${fr(i('r') + '²', i('R') + '²')}`, 'λ'],
    sheet: () => [`σ${i('A')}`, `2σ${i('A')}`, 'σ', '0'],
    cond: () => [`σ${i('A')}`, `2σ${i('A')}`, fr(`σ${i('A')}`, '2'), '0']
  };
  const ENC_WHY = {
    point: () => 'The whole charge is inside the sphere.',
    ball: inn => inn ? 'Only the charge in the volume inside r counts: the fraction r³/R³ of Q.' : 'P is outside the ball, so all of Q is inside the surface.',
    shell: inn => inn ? 'A conductor keeps all its charge on its outer surface, so none of it is inside r < R.' : 'P is outside the sphere, so all of Q is inside the surface.',
    line: () => 'The cylinder encloses a length L of the wire, which holds λL.',
    rod: inn => inn ? 'Only the part of the cross-section inside r counts: the fraction r²/R² of λL.' : 'P is outside the cylinder, so the full λL is inside the surface.',
    tube: inn => inn ? 'A conductor keeps all its charge on its outer surface, so none of it is inside r < R.' : 'P is outside the cylinder, so the full λL is inside the surface.',
    sheet: () => 'The pillbox cuts out an area A of the sheet, which holds σA.',
    cond: () => 'The pillbox cuts out an area A of the charged face, which holds σA.'
  };
  const SYM = {
    sphere: ['Spherical', 'The charge looks the same from every direction around its center, so E points radially and depends only on r.'],
    cyl: ['Cylindrical', 'A long line or cylinder looks the same if you slide along it or spin it, so E points radially, straight to or from the axis.'],
    pill: ['Planar', 'A huge flat sheet looks the same everywhere along it, so E is perpendicular to it.'],
    pillc: ['Planar', 'A huge flat face looks the same everywhere along it, so E is perpendicular to it.']
  };
  const SURFS = {
    sphere: `Sphere of radius ${i('r')} centered on the charge, through P`,
    cyl: `Cylinder of radius ${i('r')} and length ${i('L')} around the axis, through P`,
    pill: 'Pillbox through the sheet, one cap on each side, one cap at P',
    pillc: 'Pillbox with one cap inside the metal and one cap at P',
    cube: 'Cube centered on the charge, with P on one face',
    patch: 'A flat square patch of the sheet, with P above it (not a closed surface)'
  };
  const SURF_WHY = {
    sphere: 'On a concentric sphere E is perpendicular to the surface and the same size everywhere, so it comes out of the integral.',
    cyl: 'On a coaxial cylinder E is perpendicular to the side and the same size there; the caps are parallel to E.',
    pill: 'A pillbox through the sheet has E perpendicular to both caps and parallel to the side.',
    pillc: 'E = 0 inside the metal, so a cap there adds nothing; the outside cap is perpendicular to E.'
  };
  const FLUX_SET = {
    sphere: [`${i('E')}(4π${i('r')}²)`, `${i('E')}(${fr('4', '3')}π${i('r')}³)`, `${i('E')}(π${i('r')}²)`, `${i('E')}(2π${i('rL')})`],
    cyl: [`${i('E')}(2π${i('rL')})`, `${i('E')}(2π${i('rL')} + 2π${i('r')}²)`, `${i('E')}(π${i('r')}²${i('L')})`, `${i('E')}(4π${i('r')}²)`],
    pill: [`2${i('EA')}`, i('EA'), '0', `${i('E')}(4π${i('r')}²)`],
    pillc: [i('EA'), `2${i('EA')}`, '0', `${i('E')}(4π${i('r')}²)`]
  };
  const FLUX_WHY = {
    sphere: 'E is the same everywhere on the sphere and perpendicular to it, so the flux is E times the area 4πr².',
    cyl: 'The caps are parallel to E and add 0; only the curved side, area 2πrL, counts.',
    pill: 'Each cap gets EA and the side is parallel to E, so the total is 2EA.',
    pillc: 'The cap in the metal sees E = 0 and the side is parallel to E, so only the outside cap counts: EA.'
  };
  // |E| against distance, for the graph question (R in cm)
  const CURVES = {
    inv2: { f: r => 1 / (r * r), a: 'Falls off steeply, like 1 over r squared.', d: 'Falls off as 1/r² everywhere, like any point charge.' },
    inv1: { f: r => 1 / r, a: 'Falls off gently, like 1 over r.', d: 'Falls off as 1/r, slower than a point charge.' },
    flat: { f: () => 1, a: 'A flat line: the same at every distance.', d: 'The same at every distance: the field of a huge flat sheet does not fall off.' },
    lin: { f: r => r, a: 'A straight line rising from zero.', d: 'Grows steadily with distance.' },
    ball: { f: (r, R) => r < R ? r / R ** 3 : 1 / (r * r), R: true, a: 'Rises in a straight line up to R, then falls like 1 over r squared.', d: 'Rises linearly inside (E ∝ r), peaks at R, then falls as 1/r².' },
    shell: { f: (r, R) => r < R ? 0 : 1 / (r * r), R: true, jump: true, a: 'Zero up to R, jumps up at R, then falls like 1 over r squared.', d: 'Zero inside the metal, jumps up at R, then falls as 1/r².' },
    rod: { f: (r, R) => r < R ? r / (R * R) : 1 / r, R: true, a: 'Rises in a straight line up to R, then falls like 1 over r.', d: 'Rises linearly inside (E ∝ r), peaks at R, then falls as 1/r.' },
    tube: { f: (r, R) => r < R ? 0 : 1 / r, R: true, jump: true, a: 'Zero up to R, jumps up at R, then falls like 1 over r.', d: 'Zero inside the metal, jumps up at R, then falls as 1/r.' },
    linflat: { f: (r, R) => r < R ? r / R : 1, R: true, a: 'Rises up to R, then stays flat.', d: 'Rises inside, then stays flat outside.' }
  };
  const CURVE_SET = {
    point: ['inv2', 'inv1', 'flat', 'lin'], ball: ['ball', 'shell', 'inv2', 'linflat'], shell: ['shell', 'ball', 'inv2', 'linflat'],
    line: ['inv1', 'inv2', 'flat', 'lin'], rod: ['rod', 'tube', 'inv1', 'linflat'], tube: ['tube', 'rod', 'inv1', 'flat'],
    sheet: ['flat', 'inv2', 'inv1', 'lin'], cond: ['flat', 'inv2', 'inv1', 'lin']
  };
  // a small |E| against r plot, as an SVG string
  function miniGraph(name, R, lx = 'r') {
    const c = CURVES[name], W = 160, H = 92, pl = 14, pb = 16, pt = 8, RM = 30;
    const X = r => pl + (W - pl - 6) * r / RM;
    const pts = [];
    for (let k = 0; k <= 90; k++) { const r = 1 + (RM - 1) * k / 90; pts.push([r, c.f(r, R)]); }
    // 1/r curves blow up near 0: scale to the value at r = 4 and start drawing once on scale
    const ymax = Math.max(...pts.filter(([r]) => r >= 4).map(p => p[1])) * 1.15 || 1;
    const Y = v => pt + (H - pt - pb) * (1 - v / ymax);
    const segs = (c.jump ? [pts.filter(([r]) => r < R), pts.filter(([r]) => r >= R)] : [pts]).map(g => g.filter(p => p[1] <= ymax));
    let o = `<svg class="mini" viewBox="0 0 ${W} ${H}" role="img" aria-label="${c.a}"><path class="c-ax" d="M${pl} ${pt}V${H - pb}H${W - 2}"/>`;
    if (c.R) o += `<path class="c-R" d="M${X(R)} ${pt}V${H - pb}"/><text class="c-t it" x="${X(R) - 4}" y="${H - 2}">R</text>`;
    o += segs.filter(g => g.length).map(g => `<path class="c-line" d="${g.map(([r, v], k) => `${k ? 'L' : 'M'}${X(r).toFixed(1)} ${Y(v).toFixed(1)}`).join('')}"/>`).join('');
    o += `<text class="c-t it" x="${W - 10}" y="${H - 2}">${lx}</text><text class="c-t it" x="0" y="${pt + 8}">E</text></svg>`;
    return o;
  }
  const shuffle = (a, rng) => { for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(rng() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
  // options: correct first in `list`; returned shuffled, each { h, ok }
  const opts = (list, rng) => shuffle(list.map((h, n) => ({ h, ok: n === 0 })), rng);

  // ---- hard mode tables: ρ(r), Q_enc choices and E choices, correct first ----
  // E entries: [html, v(ρ₀ or A in SI, R m, r m)]
  const r0 = 'ρ<sub>0</sub>', ri = i('r'), Ri = i('R'), Li = i('L'), Ai = i('A'), f43 = frac('4', '3');
  const HARD = {
    sr: {
      rho: x => `${r0}${frac(x, Ri)}`, desc: 'grows in proportion to the distance from the center',
      enc: inn => inn ? [frac(`π${r0}${ri}⁴`, Ri), frac(`4π${r0}${ri}⁴`, `3${Ri}`), frac(`4π${r0}${ri}⁴`, Ri), `π${r0}${Ri}³`]
        : [`π${r0}${Ri}³`, frac(`π${r0}${ri}⁴`, Ri), `${f43}π${r0}${Ri}³`, `4π${r0}${Ri}³`],
      work: inn => inn ? `${frac(`4π${r0}`, Ri)}∫<sub>0</sub><sup>${ri}</sup>${i('r′')}³d${i('r′')} = ${frac(`4π${r0}`, Ri)}·${frac(ri + '⁴', '4')} = ${frac(`π${r0}${ri}⁴`, Ri)}`
        : `${frac(`4π${r0}`, Ri)}·${frac(Ri + '⁴', '4')} = π${r0}${Ri}³`,
      E: inn => inn ? [[frac(`${r0}${ri}²`, `4${e0}${Ri}`), (p, R, r) => p * r * r / (4 * EPS0 * R)], [frac(`${r0}${ri}²`, `3${e0}${Ri}`), (p, R, r) => p * r * r / (3 * EPS0 * R)],
        [frac(`${r0}${ri}`, `3${e0}`), (p, R, r) => p * r / (3 * EPS0)], [frac(`${r0}${Ri}³`, `4${e0}${ri}²`), (p, R, r) => p * R ** 3 / (4 * EPS0 * r * r)]]
        : [[frac(`${r0}${Ri}³`, `4${e0}${ri}²`), (p, R, r) => p * R ** 3 / (4 * EPS0 * r * r)], [frac(`${r0}${ri}²`, `4${e0}${Ri}`), (p, R, r) => p * r * r / (4 * EPS0 * R)],
          [frac(`${r0}${Ri}³`, `3${e0}${ri}²`), (p, R, r) => p * R ** 3 / (3 * EPS0 * r * r)], [frac(`${r0}${Ri}`, `4${e0}`), (p, R) => p * R / (4 * EPS0)]],
      curves: ['sq', 'ball', 'inv2', 'shell']
    },
    sd: {
      rho: x => `${r0}(1 − ${frac(x, Ri)})`, desc: 'has its largest magnitude at the center and falls to zero at the surface',
      enc: inn => inn ? [`4π${r0}(${frac(ri + '³', '3')} − ${frac(ri + '⁴', '4' + Ri)})`, `${f43}π${ri}³·${r0}(1 − ${frac(ri, Ri)})`, `4π${r0}(${ri}³ − ${frac(ri + '⁴', Ri)})`, frac(`π${r0}${Ri}³`, '3')]
        : [frac(`π${r0}${Ri}³`, '3'), `4π${r0}(${frac(ri + '³', '3')} − ${frac(ri + '⁴', '4' + Ri)})`, `${f43}π${r0}${Ri}³`, `4π${r0}${Ri}³`],
      work: inn => inn ? `4π${r0}∫<sub>0</sub><sup>${ri}</sup>(${i('r′')}² − ${frac(i('r′') + '³', Ri)})d${i('r′')} = 4π${r0}(${frac(ri + '³', '3')} − ${frac(ri + '⁴', '4' + Ri)})`
        : `4π${r0}(${frac(Ri + '³', '3')} − ${frac(Ri + '³', '4')}) = ${frac(`π${r0}${Ri}³`, '3')}`,
      E: inn => inn ? [[`${frac(r0, e0)}(${frac(ri, '3')} − ${frac(ri + '²', '4' + Ri)})`, (p, R, r) => p / EPS0 * (r / 3 - r * r / (4 * R))],
        [`${frac(r0 + ri, '3' + e0)}(1 − ${frac(ri, Ri)})`, (p, R, r) => p * r / (3 * EPS0) * (1 - r / R)], [frac(r0 + ri, '3' + e0), (p, R, r) => p * r / (3 * EPS0)],
        [frac(r0 + Ri + '³', '12' + e0 + ri + '²'), (p, R, r) => p * R ** 3 / (12 * EPS0 * r * r)]]
        : [[frac(r0 + Ri + '³', '12' + e0 + ri + '²'), (p, R, r) => p * R ** 3 / (12 * EPS0 * r * r)], [frac(r0 + Ri + '³', '3' + e0 + ri + '²'), (p, R, r) => p * R ** 3 / (3 * EPS0 * r * r)],
          [`${frac(r0, e0)}(${frac(ri, '3')} − ${frac(ri + '²', '4' + Ri)})`, (p, R, r) => p / EPS0 * (r / 3 - r * r / (4 * R))], [frac(r0 + Ri + '³', '4' + e0 + ri + '²'), (p, R, r) => p * R ** 3 / (4 * EPS0 * r * r)]],
      curves: ['hump', 'ball', 'inv2', 'flatin']
    },
    sa: {
      rho: x => frac(Ai, x), desc: 'falls off as 1/r from the center',
      enc: inn => inn ? [`2π${Ai}${ri}²`, `${f43}π${Ai}${ri}²`, `4π${Ai}${ri}²`, `2π${Ai}${Ri}²`]
        : [`2π${Ai}${Ri}²`, `2π${Ai}${ri}²`, `4π${Ai}${Ri}²`, `${f43}π${Ai}${Ri}²`],
      work: inn => inn ? `4π${Ai}∫<sub>0</sub><sup>${ri}</sup>${i('r′')}d${i('r′')} = 4π${Ai}·${frac(ri + '²', '2')} = 2π${Ai}${ri}²` : `4π${Ai}·${frac(Ri + '²', '2')} = 2π${Ai}${Ri}²`,
      E: inn => inn ? [[frac(Ai, '2' + e0), p => p / (2 * EPS0)], [frac(Ai, e0), p => p / EPS0], [frac(Ai, '3' + e0), p => p / (3 * EPS0)], [frac(Ai, `4π${e0}${ri}`), (p, R, r) => p / (4 * Math.PI * EPS0 * r)]]
        : [[frac(Ai + Ri + '²', '2' + e0 + ri + '²'), (p, R, r) => p * R * R / (2 * EPS0 * r * r)], [frac(Ai, '2' + e0), p => p / (2 * EPS0)],
          [frac(Ai + Ri + '²', '3' + e0 + ri + '²'), (p, R, r) => p * R * R / (3 * EPS0 * r * r)], [frac(Ai + Ri, '2' + e0 + ri), (p, R, r) => p * R / (2 * EPS0 * r)]],
      curves: ['flatin', 'ball', 'inv2', 'flat']
    },
    cr: {
      rho: x => `${r0}${frac(x, Ri)}`, desc: 'grows in proportion to the distance from the axis',
      enc: inn => inn ? [frac(`2π${r0}${Li}${ri}³`, `3${Ri}`), frac(`π${r0}${Li}${ri}³`, Ri), frac(`2π${r0}${Li}${ri}³`, Ri), frac(`2π${r0}${Li}${Ri}²`, '3')]
        : [frac(`2π${r0}${Li}${Ri}²`, '3'), frac(`2π${r0}${Li}${ri}³`, `3${Ri}`), `π${r0}${Li}${Ri}²`, `2π${r0}${Li}${Ri}²`],
      work: inn => inn ? `${frac(`2π${r0}${Li}`, Ri)}∫<sub>0</sub><sup>${ri}</sup>${i('r′')}²d${i('r′')} = ${frac(`2π${r0}${Li}${ri}³`, `3${Ri}`)}` : `${frac(`2π${r0}${Li}`, Ri)}·${frac(Ri + '³', '3')} = ${frac(`2π${r0}${Li}${Ri}²`, '3')}`,
      E: inn => inn ? [[frac(r0 + ri + '²', '3' + e0 + Ri), (p, R, r) => p * r * r / (3 * EPS0 * R)], [frac(r0 + ri + '²', '2' + e0 + Ri), (p, R, r) => p * r * r / (2 * EPS0 * R)],
        [frac(r0 + ri, '2' + e0), (p, R, r) => p * r / (2 * EPS0)], [frac(r0 + Ri + '²', '3' + e0 + ri), (p, R, r) => p * R * R / (3 * EPS0 * r)]]
        : [[frac(r0 + Ri + '²', '3' + e0 + ri), (p, R, r) => p * R * R / (3 * EPS0 * r)], [frac(r0 + Ri + '²', '2' + e0 + ri), (p, R, r) => p * R * R / (2 * EPS0 * r)],
          [frac(r0 + ri + '²', '3' + e0 + Ri), (p, R, r) => p * r * r / (3 * EPS0 * R)], [frac(r0 + Ri + '³', '3' + e0 + ri + '²'), (p, R, r) => p * R ** 3 / (3 * EPS0 * r * r)]],
      curves: ['sqcyl', 'rod', 'inv1', 'tube']
    }
  };
  Object.assign(CURVES, {
    sq: { f: (r, R) => r < R ? r * r / R ** 4 : 1 / (r * r), R: true, a: 'Curves upward like r squared up to R, then falls like 1 over r squared.', d: 'Inside, |E| ∝ r² (curving up), then 1/r² outside.' },
    hump: { f: (r, R) => r < R ? r / 3 - r * r / (4 * R) : R ** 3 / (12 * r * r), R: true, a: 'Rises, peaks before R, dips a little, then falls like 1 over r squared.', d: 'Inside, |E| = (|ρ₀|/ε₀)(r/3 − r²/4R): it rises, peaks at r = 2R/3, then falls a little; outside 1/r².' },
    flatin: { f: (r, R) => r < R ? 1 / (R * R) : 1 / (r * r), R: true, a: 'Flat up to R, then falls like 1 over r squared.', d: 'Inside (0 < r < R), |E| = |A|/2ε₀ is the same at every r; outside it falls as 1/r².' },
    sqcyl: { f: (r, R) => r < R ? r * r / R ** 3 : 1 / r, R: true, a: 'Curves upward like r squared up to R, then falls like 1 over r.', d: 'Inside, |E| ∝ r² (curving up), then 1/r outside.' }
  });

  // The questions for one problem. Each: { id, label, ask, opts: [{ h, ok }], ans, why }.
  function quiz(key, q, R, r, rng = Math.random) {
    const m = MODELS[key], res = solve(key, q, R, r), inn = res.inside, s = SURF[m.surf];
    const lx = m.surf.startsWith('pill') ? 'x' : 'r';
    const qs = [];
    const sym = SYM[m.surf];
    qs.push({ id: 'sym', label: 'Symmetry', ask: 'What symmetry does this charge distribution have?',
      opts: opts([sym[0], ...['Spherical', 'Cylindrical', 'Planar'].filter(x => x !== sym[0]), 'None: Gauss\'s law can\'t find E here'], rng),
      ans: sym[0], why: sym[1] });
    const sk = m.surf, others = sk.startsWith('pill') ? ['sphere', 'cyl', 'patch'] : ['sphere', 'cyl', 'pill', 'cube'].filter(x => x !== sk);
    qs.push({ id: 'surf', label: 'Surface', ask: 'Which Gaussian surface should you use?',
      opts: opts([SURFS[sk], ...others.map(x => SURFS[x])], rng), ans: s.surf, why: SURF_WHY[sk] });
    qs.push({ id: 'flux', label: 'Flux', ask: `Written in terms of the unknown ${i('E')}, what does ∮<b>E</b>·d<b>A</b> reduce to on that surface?`,
      opts: opts(FLUX_SET[sk], rng), ans: `∮<b>E</b>·d<b>A</b> = ${FLUX_SET[sk][0]}`, why: FLUX_WHY[sk] });
    const H = HARD[key];
    const enc = H ? H.enc(inn) : ENC_SET[key](inn);
    if (H) {
      // set up the integral: thin shells of volume dV, out to r (inside) or R (outside)
      const rp = i('r′'), sph = m.surf === 'sphere', lim = inn ? ri : Ri, wl = inn ? Ri : ri;
      const dV = sph ? `4π${rp}²d${rp}` : `2π${rp}${Li}d${rp}`, vol = sph ? `${f43}π${lim}³` : `π${lim}²${Li}`;
      const int = (top, body) => `∫<sub>0</sub><sup>${top}</sup> ${body}`;
      const right = int(lim, `${H.rho(rp)} · ${dV}`);
      qs.push({ id: 'int', label: 'Integral', ask: `ρ changes with distance. Which expression gives ${qenc}?`,
        opts: opts([right, `${H.rho(lim)} · ${vol}`, int(lim, `${H.rho(rp)} d${rp}`), int(wl, `${H.rho(rp)} · ${dV}`)], rng),
        ans: `${qenc} = ${right}`,
        why: `ρ is not constant, so you can't multiply it by the volume. Add up thin ${sph ? 'shells' : 'cylindrical shells'} of volume d${i('V')} = ${dV}` +
          (inn ? `, from the center out to the Gaussian surface at ${ri}.` : `. There is no charge past ${Ri}, so the integral stops at ${Ri}.`) });
    }
    qs.push({ id: 'enc', label: qenc, ask: `How much charge is inside the surface (${qenc})?`,
      opts: opts(enc, rng), ans: `${qenc} = ${enc[0]}`, why: H ? `${qenc} = ${H.work(inn)}` : ENC_WHY[key](inn) });
    const dir = res.E === 0 ? 2 : res.E > 0 ? 0 : 1;
    const DIRS = ['Away from the charge (outward)', 'Toward the charge (inward)', `No field: ${i('E')} = 0`, 'Along the surface, around the charge'];
    const dirWhy = dir === 2 ? `${qenc} = 0 and by symmetry E is the same everywhere on the surface, so E = 0.`
      : dir === 0 ? 'The charge is positive and field lines start on positive charge, so E points away from it.'
        : 'The charge is negative and field lines end on negative charge, so E points toward it.';
    qs.push({ id: 'dir', label: 'Direction', ask: `Which way does <b>E</b> point at P?`,
      opts: opts([DIRS[dir], ...DIRS.filter((x, n) => n !== dir)], rng), ans: DIRS[dir], why: dirWhy });
    const F = formulas(key === 'point' ? 'q' : 'Q');
    const eList = H ? H.E(inn).map(([h, v]) => ({ h, v })) : E_SET[key](inn).map(n => F[n]);
    qs.push({ id: 'Ef', label: `${i('E')} formula`, ask: `Solve Gauss's law for ${i('E')}. Which expression is right?`,
      opts: opts(eList.map(f => `${i('E')} = ${f.h}`), rng), ans: `${i('E')} = ${eList[0].h}`,
      why: `${s.flux} = ${frac(enc[0], e0)} &nbsp;⇒&nbsp; ${i('E')} = ${eList[0].h}` });
    const Q = Math.abs(q) * (m.scale || nC), Rm = R * cm, rm = r * cm, E = Math.abs(res.E);
    {
      // wrong formulas, plus the classic slips: lengths left in cm, a factor of 2, a power of 10
      const slip = { sphere: 1e4, cyl: 1e2 }[m.surf] || 2;
      const cand = [...eList.slice(1).map(f => f.v(Q, Rm, rm)), E * slip, E / 2, E * 2, E * 10, E / 10];
      if (E === 0) cand.push(...['kr2', 'kR2', 'l1', 'lR'].map(n => F[n].v(Q, Rm, rm)));
      const vals = [E];
      for (const v of cand) if (v > 0 && vals.every(w => Math.abs(v - w) > 0.08 * Math.max(v, w))) { if (vals.length < 4) vals.push(v); }
      const unitSI = H ? (key === 'sa' ? 'C/m²' : 'C/m³') : { sphere: 'C', cyl: 'C/m', pill: 'C/m²', pillc: 'C/m²' }[m.surf];
      const given = `${lx} = ${+(rm).toPrecision(3)} m` + (m.hasR ? `, ${i('R')} = ${+(Rm).toPrecision(3)} m` : '') +
        `, ${m.sym === 'q' || m.sym === 'Q' ? i(m.sym) : m.sym} = ${fmt(Math.sign(q) * Q)} ${unitSI}`;
      qs.push({ id: 'Ev', label: `|${i('E')}|`, ask: `What is the size of ${i('E')} at P?`,
        opts: opts(vals.map(v => `${fmt(v)} N/C`), rng), ans: `|${i('E')}| = <b>${fmt(E)}</b> N/C`,
        why: E === 0 ? `Inside the metal ${qenc} = 0, so ${i('E')} = 0 N/C no matter what the numbers are.` : `Work in SI units (cm → m): ${given}. Then ${i('E')} = ${eList[0].h} = ${fmt(res.E)} N/C, so |${i('E')}| = ${fmt(E)} N/C.` });
    }
    const cs = H ? H.curves : CURVE_SET[key];
    qs.push({ id: 'graph', label: 'Graph', ask: `Which graph shows |${i('E')}| against ${i(lx)}?`,
      opts: opts(cs.map(n => miniGraph(n, R, lx)), rng), graph: true, ans: CURVES[cs[0]].d, why: CURVES[cs[0]].d });
    return qs;
  }

  // a random problem: r sits clearly inside or outside R (never on it)
  function randomProblem(shape, mat, rng = Math.random, hardKey) {
    const pk = a => a[Math.floor(rng() * a.length)];
    const key = hardKey || SHAPES[shape][mat] || SHAPES[shape].ins, m = MODELS[key];
    const q = pk(m.pool) * (rng() < 0.7 ? 1 : -1), R = pk(R_POOL);
    let r;
    if (m.hasR) r = rng() < 0.5 ? Math.max(2, Math.round(R * (0.3 + 0.5 * rng()))) : Math.min(30, R + 2 + Math.floor(rng() * 12));
    else r = 3 + Math.floor(rng() * 20);
    return { key, q, R, r };
  }

  const api = { MODELS, SHAPES, R_POOL, solve, steps, fmt, EPS0, K, problem, quiz, randomProblem, HARD_KEYS, HARD };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  if (typeof document === 'undefined') return;

  // ---- page ----
  const $ = s => document.querySelector(s);
  const svg = $('#gSvg'), chart = $('#gChart');
  const SC = 6;                  // px per cm
  const CX = 320, CY = 200;
  const R_MIN = 2, R_MAX = 30;

  const st = { shape: 'sphere', mat: 'ins', key: 'ball', q: 4, R: 10, r: 14, hide: false, shown: 0, quiz: false, hard: false, qz: null };
  try {
    const urlHard = /[?&]hard=1/.test(location.search);
    st.quiz = urlHard || /[?&]quiz=1/.test(location.search) || localStorage.getItem('gaussQuiz') === '1';
    st.hard = urlHard || (st.quiz && localStorage.getItem('gaussHard') === '1');
  } catch (e) { /* storage blocked */ }
  // where to draw signs in the flat picture: the distance holding fraction f of the charge in the
  // drawn slice, weighting ρ by 2πx (a sphere's disk) or by 1 (a cylinder's side view)
  const RHO = { sr: x => x, sd: x => 1 - x, sa: x => 1 / Math.max(x, 0.02), cr: x => x };
  const chargeRadius = (key, R, f) => {
    const n = 400, w = x => RHO[key](x) * (MODELS[key].surf === 'sphere' ? x : 1);
    let tot = 0; for (let k = 0; k < n; k++) tot += w((k + 0.5) / n);
    let acc = 0;
    for (let k = 0; k < n; k++) { acc += w((k + 0.5) / n); if (acc >= f * tot) return R * (k + 1) / n; }
    return R;
  };
  // Quiz mode hides each part of the drawing until its question is answered.
  const seen = id => {
    if (!st.quiz || !st.qz) return true;
    const n = st.qz.qs.findIndex(x => x.id === id);
    return n < 0 || n < st.qz.at || (n === st.qz.at && st.qz.picks[n] != null);
  };
  const keyFor = (shape, mat) => SHAPES[shape][mat] || SHAPES[shape].ins;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const dot = (x, y) => st.quiz ? `<circle class="g-p" cx="${x}" cy="${y}" r="5"/>` + txt(x + 8, y - 8, 'P', 'g-lbl b') : '';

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
    } else if (m.hard) {
      // nonuniform: signs bunch up where ρ is large
      o += `<circle class="g-body ${c}" cx="${CX}" cy="${CY}" r="${Rs}"/>`;
      for (let k = 0; k < 16; k++) {
        const a = k * 2.4, d = chargeRadius(st.key, st.R, (k + 0.5) / 16) * SC * 0.92;
        o += sign(CX + d * Math.cos(a), CY + d * Math.sin(a) + 5, pos);
      }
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
      if (Rs > 50 && ly !== null && seen('Ef')) o += txt(CX - 22, ly, 'E = 0', 'g-lbl it sm');
    }
    if (m.hasR) o += txt(CX + Rs * 0.71 + 6, CY + Rs * 0.71 + 14, 'R', 'g-lbl it');
    // Gaussian sphere
    if (seen('surf')) o += `<circle class="g-surf" cx="${CX}" cy="${CY}" r="${rs}"/>` +
      `<ellipse class="g-eq" cx="${CX}" cy="${CY}" rx="${rs}" ry="${rs * 0.28}"/>`;
    o += `<line class="g-rline" x1="${CX}" y1="${CY}" x2="${CX + rs * 0.87}" y2="${CY - rs * 0.5}"/>` +
      txt(CX + rs * 0.45 - 4, CY - rs * 0.25 - 8, 'r', 'g-lbl it acc') + dot(CX + rs * 0.87, CY - rs * 0.5);
    if (res.E !== 0 && seen('dir')) for (let k = 0; k < 8; k++) {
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
    } else if (m.hard) {
      o += `<rect class="g-body ${c}" x="20" y="${CY - Rs}" width="600" height="${2 * Rs}"/>`;
      for (let x = 40, k = 0; x < 620; x += 30, k++) {
        const d = chargeRadius(st.key, st.R, ((k * 3) % 8 + 0.5) / 8) * SC * 0.9;
        o += sign(x, CY + 5 + (k % 2 ? d : -d), pos);
      }
      o += txt(28, CY - Rs - 8, 'R', 'g-lbl it');
    } else if (st.key === 'rod') {
      o += `<rect class="g-body ${c}" x="20" y="${CY - Rs}" width="600" height="${2 * Rs}"/>`;
      for (let x = 50; x < 620; x += 60) o += sign(x, CY + 5 + (x % 120 ? -Rs / 3 : Rs / 3), pos);
      o += txt(28, CY - Rs - 8, 'R', 'g-lbl it');
    } else {
      o += `<rect class="g-metal" x="20" y="${CY - Rs}" width="600" height="${2 * Rs}"/>` +
        `<path class="g-ring ${c}" d="M20 ${CY - Rs}H620M20 ${CY + Rs}H620"/>`;
      for (let x = 50; x < 620; x += 40) o += sign(x, CY - Rs + 14, pos) + sign(x, CY + Rs - 4, pos);
      o += txt(28, CY - Rs - 8, 'R', 'g-lbl it');
      if (Rs > 40 && seen('Ef')) o += txt(40, CY + 6, 'E = 0', 'g-lbl it sm');
    }
    // Gaussian cylinder: side carries flux, caps carry none
    if (seen('surf')) o += `<rect class="g-fill" x="${xL}" y="${CY - rs}" width="${xR - xL}" height="${2 * rs}"/>` +
      `<path class="g-surf" d="M${xL} ${CY - rs}H${xR}M${xL} ${CY + rs}H${xR}"/>` +
      `<ellipse class="g-cap" cx="${xL}" cy="${CY}" rx="${rx}" ry="${rs}"/>` +
      `<ellipse class="g-cap" cx="${xR}" cy="${CY}" rx="${rx}" ry="${rs}"/>` +
      (seen('flux') ? txt(xL - rx - 14, CY - rs * 0.6, '0', 'g-zero') + txt(xR + rx + 4, CY - rs * 0.6, '0', 'g-zero') : '');
    o += `<line class="g-rline" x1="${CX}" y1="${CY}" x2="${CX}" y2="${CY - rs}"/>` + txt(CX + 6, CY - rs / 2 + 5, 'r', 'g-lbl it acc') + dot(CX, CY - rs);
    if (seen('surf')) o += `<path class="g-dim" d="M${xL} ${CY + rs + 18}H${xR}M${xL} ${CY + rs + 12}v12M${xR} ${CY + rs + 12}v12"/>` +
      txt(CX - 4, Math.min(CY + rs + 36, 396), 'L', 'g-lbl it');
    if (res.E !== 0 && seen('dir')) for (const x of [235, 290, 350, 405]) for (const s of [-1, 1]) {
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
      if (seen('Ef')) o += txt(40, 50, 'E = 0', 'g-lbl it');
    } else {
      o += `<rect class="g-body ${c}" x="${CX - 5}" y="20" width="10" height="360"/>`;
      for (let y = 40; y < 380; y += 34) o += sign(CX + 14, y + 5, pos);
    }
    if (seen('surf')) {
      o += `<rect class="g-fill" x="${x0}" y="${CY - ry}" width="${x1 - x0}" height="${2 * ry}"/>` +
        `<path class="g-cap" d="M${x0} ${CY - ry}H${x1}M${x0} ${CY + ry}H${x1}"/>` +
        (seen('flux') ? txt((x0 + x1) / 2 + (cond ? 22 : 30), CY - ry - 8, '0', 'g-zero') : '');
      o += `<ellipse class="${cond ? 'g-cap' : 'g-surf'}" cx="${x0}" cy="${CY}" rx="${rx}" ry="${ry}"/>` +
        `<ellipse class="g-surf" cx="${x1}" cy="${CY}" rx="${rx}" ry="${ry}"/>`;
      if (cond && seen('flux')) o += txt(x0 - 6, CY + ry + 22, '0', 'g-zero');
      o += txt(x1 + rx + 4, CY + ry + 18, 'A', 'g-lbl it');
    }
    o += dot(x1, CY) + `<path class="g-dim" d="M${CX} ${CY + ry + 34}H${x1}M${x1} ${CY + ry + 28}v12"/>` +
      txt((CX + x1) / 2 - 4, CY + ry + 54, 'x', 'g-lbl it acc');
    if (res.E !== 0 && seen('dir')) for (const dy of [-30, 0, 30]) {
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
    const sh = SHAPES[st.shape], other = m.hard ? null : sh.cond ? (st.mat === 'cond' ? sh.ins : sh.cond) : null;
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

  // ---- quiz rail ----
  function quizHTML() {
    const z = st.qz, L = 'ABCD';
    const done = z.qs.slice(0, z.at).map((x, n) => {
      const ok = x.opts[z.picks[n]].ok;
      return `<li class="${ok ? 'ok' : 'bad'}"><span class="sk">${x.label}</span><span class="sv">${x.ans}</span>` +
        `<span class="mk" aria-label="${ok ? 'Right' : 'Wrong'}">${ok ? '✓' : '✗'}</span></li>`;
    }).join('');
    let cur;
    if (z.at < z.qs.length) {
      const x = z.qs[z.at], p = z.picks[z.at], ans = p != null;
      cur = `<div class="qcard"><p class="qn">Step ${z.at + 1} of ${z.qs.length} · ${x.label}</p><p class="qtext">${x.ask}</p>` +
        `<div class="opts${x.graph ? ' graphs' : ''}">` + x.opts.map((o, n) =>
          `<button data-o="${n}"${ans ? ' disabled' : ''} class="${ans && o.ok ? 'right' : ans && n === p ? 'wrong' : ''}">` +
          `<span class="k">${L[n]}</span><span class="oh">${o.h}</span></button>`).join('') + '</div>' +
        (ans ? `<p class="why"><b>${x.opts[p].ok ? 'Right.' : 'Not quite.'}</b> ${x.why}</p>` +
          `<button class="primary next" id="gNext">${z.at + 1 < z.qs.length ? 'Next step' : 'Finish'}</button>` : '') + '</div>';
    } else {
      const right = z.qs.filter((x, n) => x.opts[z.picks[n]].ok).length;
      cur = `<div class="qcard end"><p class="qtext"><b>${right} / ${z.qs.length}</b> steps right.</p>` +
        `<button class="primary next" id="gAgain">New problem</button></div>`;
    }
    return `<ol class="qdone">${done}</ol>${cur}`;
  }

  function render() {
    // quiz mode: a new setup means a new set of questions
    if (st.quiz) {
      const sig = [st.key, st.q, st.R, st.r].join('|');
      if (!st.qz || st.qz.sig !== sig) st.qz = { sig, qs: quiz(st.key, st.q, st.R, st.r), at: 0, picks: [] };
    }
    // a Gaussian sphere never sits exactly on the charged shell (E jumps there):
    // step past it in the direction the surface was moving
    if ((st.key === 'shell' || st.key === 'tube') && st.r === st.R) st.r = st.prev > st.R ? st.R - 0.5 : st.R + 0.5;
    st.prev = st.r;
    const m = MODELS[st.key], res = solve(st.key, st.q, st.R, st.r);
    const draw = { sphere: drawSphere, cyl: drawCyl, pill: drawPill, pillc: drawPill }[m.surf];
    svg.innerHTML = draw(m, res);
    drawChart(m, res);

    // quiz: word problem on top, questions in the rail, numbers hidden until earned
    $('#gProb').hidden = !st.quiz;
    $('#gQz').hidden = !st.quiz;
    $('#gSteps').hidden = st.quiz;
    $('#gHide').hidden = st.quiz;
    $('#gVals').hidden = st.quiz;
    $('#gQuizBtn').setAttribute('aria-pressed', String(st.quiz));
    $('#gHardBtn').setAttribute('aria-pressed', String(st.hard));
    $('#gHardBtn').hidden = !st.quiz;
    sel.hidden = st.quiz && st.hard;
    $('#gRail').textContent = st.quiz ? 'Quiz' : 'Setup';
    $('.stage .controls').hidden = st.quiz;
    svg.style.cursor = st.quiz ? 'default' : '';
    $('.chart').hidden = !seen('graph');
    if (st.quiz) {
      $('#gProbText').innerHTML = problem(st.key, st.q, st.R, st.r);
      $('#gQz').innerHTML = quizHTML();
    }

    // config figures
    const sg = st.q > 0 ? '+' : '−';
    $('#gVals').innerHTML = `<span><i>${m.sym}</i> = ${sg}${Math.abs(st.q)} ${m.unit}</span>` +
      (m.hasR ? `<span><i>R</i> = ${st.R} cm</span>` : '');
    $('#gMat').hidden = !SHAPES[st.shape].cond || (st.quiz && st.hard);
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
    const hid = '<span class="z">?</span>', showE = seen('Ev') && seen('Ef');
    $('#roQ').innerHTML = `<span class="k"><i>Q</i><sub>enc</sub>${per}</span><span class="v">${seen('enc') ? `<span>${fmt(res.enc)}</span> <small>${encU}</small>` : hid}</span>`;
    const fluxU = { sphere: 'N·m²/C', cyl: 'N·m/C', pill: 'N/C', pillc: 'N/C' }[m.surf];
    $('#roF').innerHTML = `<span class="k">Φ<sub>E</sub>${per}</span><span class="v">${seen('enc') ? `<span>${fmt(res.enc / EPS0)}</span> <small>${fluxU}</small>` : hid}</span>`;
    $('#roE').innerHTML = `<span class="k"><i>E</i></span><span class="v">${showE ? `<span>${fmt(Math.abs(res.E))}</span> <small>N/C</small>` : hid}</span>`;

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
    sel.value = st.shape;
    if (st.quiz && st.hard) {
      const key = pick(HARD_KEYS);
      st.shape = MODELS[key].surf === 'cyl' ? 'cyl' : 'sphere'; st.mat = 'ins'; sel.value = st.shape;
      Object.assign(st, randomProblem(st.shape, st.mat, Math.random, key));
    } else if (st.quiz) Object.assign(st, randomProblem(st.shape, st.mat));
    else {
      st.key = keyFor(st.shape, st.mat);
      st.q = pick(MODELS[st.key].pool) * (Math.random() < 0.7 ? 1 : -1);
      st.R = pick(R_POOL);
      st.r = Math.round((R_MIN + Math.random() * (R_MAX - 6)) * 2) / 2;
    }
    st.shown = 0; st.qz = null;
    render();
  }
  // same shape and material, fresh numbers (quiz mode, after changing the setup)
  const freshNumbers = () => { const p = randomProblem(st.shape, st.mat); st.q = Math.sign(st.q) * Math.abs(p.q); st.R = p.R; st.r = p.r; };

  const setKey = () => { st.key = keyFor(st.shape, st.mat); st.shown = 0; if (st.quiz) freshNumbers(); render(); };
  sel.addEventListener('change', () => { st.shape = sel.value; st.key = keyFor(st.shape, st.mat); st.q = Math.sign(st.q) * pick(MODELS[st.key].pool); setKey(); });
  $('#gMat').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { st.mat = b.dataset.m; setKey(); } });
  $('#gNew').addEventListener('click', newNumbers);
  $('#gSign').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    st.q = Math.abs(st.q) * (b.dataset.s === '+' ? 1 : -1); render();
  });
  $('#gHide').addEventListener('click', () => { st.hide = !st.hide; st.shown = 0; render(); });
  $('#gR').addEventListener('input', e => { if (!st.quiz) { st.r = +e.target.value; render(); } });
  $('#gQuizBtn').addEventListener('click', () => {
    st.quiz = !st.quiz;
    try { localStorage.setItem('gaussQuiz', st.quiz ? '1' : '0'); } catch (e) { /* ignore */ }
    if (st.quiz) newNumbers(); else { if (MODELS[st.key].hard) { st.key = keyFor(st.shape, st.mat); st.q = Math.sign(st.q) * pick(MODELS[st.key].pool); } render(); }
  });
  $('#gHardBtn').addEventListener('click', () => {
    st.hard = !st.hard;
    try { localStorage.setItem('gaussHard', st.hard ? '1' : '0'); } catch (e) { /* ignore */ }
    newNumbers();
  });
  $('#gQz').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const z = st.qz;
    if (!z) return;
    if (b.id === 'gAgain') { newNumbers(); return; }
    if (b.id === 'gNext') { z.at++; render(); const f = $('#gQz .opts button, #gAgain'); if (f) f.focus(); return; }
    if (b.dataset.o != null && z.picks[z.at] == null) { z.picks[z.at] = +b.dataset.o; render(); const nx = $('#gNext'); if (nx) nx.focus(); }
  });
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
  svg.addEventListener('pointerdown', e => { if (st.quiz) return; drag = true; svg.setPointerCapture(e.pointerId); toR(e); });
  svg.addEventListener('pointermove', e => { if (drag) toR(e); });
  svg.addEventListener('pointerup', () => { drag = false; });
  svg.addEventListener('pointercancel', () => { drag = false; });

  if (st.quiz) newNumbers(); else render();
})();
