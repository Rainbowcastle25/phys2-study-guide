// Check the mathematical steps in a typed proof using the notation shown in the exam.
(() => {
  const notation = {
    electrostatic: 'Use E and gradV for the field and potential gradient, curlEx, curlEy and curlEz for the curl components, Vxy for ∂y(∂xV) and likewise for other mixed partials. Use lineE and surfaceCurlE for the integrals.',
    faraday: 'Use lineE and surfaceCurlE for the circulation and curl integrals, dFluxBdt for the derivative of magnetic flux, surfaceDtB for the integral of ∂B/∂t, curlE for ∇×E, and dtB for ∂B/∂t.',
    circuits: 'Start each derivation with RC or RL on its own line. Use Vs, q0, i0, dq/dt, di/dt, tau, VC, VR, VL, phi for flux per turn, and emf for back EMF. Define Qmax and Imax as the steady-state values. Include an intermediate equation from solving the loop equation or verify the response by giving its time derivative in terms of the initial value. Use qCharge, qDecay, iRise, and iDecay for the special cases. Write the natural logarithm as ln(x) and absolute value as abs(x).'
  };

  function normalize(line) {
    return line.replace(/ℰ/g, 'emf').replace(/⃗/g, '').toLowerCase().normalize('NFKC')
      .replace(/∇\s*×\s*e/g, 'curle').replace(/∇\s*v/g, 'gradv').replace(/[∂d]\s*b\s*\/\s*[∂d]\s*t/g, 'dtb')
      .replace(/[−–]/g, '-').replace(/[×⋅·]/g, '*').replace(/\*\*/g, '^')
      .replace(/τ/g, 'tau').replace(/[ϕφ]/g, 'phi')
      .replace(/\bd([qi])\s*\/\s*dt\b/g, 'd$1dt').replace(/\b(q|i)\(0\)/g, (_, name) => name + '0')
      .replace(/\b(q|i|qcharge|qdecay|irise|idecay|vc|vr|vl|phi|emf)\(t\)/g, '$1').replace(/\brc\b/g, 'r*c');
  }

  const functions = { exp: Math.exp, ln: Math.log, abs: Math.abs };
  // Parse arithmetic into a function of named quantities. User input is never executed.
  function expression(source) {
    if (source.length > 256) return null;
    const tokens = source.match(/[a-z][a-z0-9]*|(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|[^\s]/g) || [];
    const names = new Set();
    let index = 0;

    function atom() {
      const token = tokens[index++];
      if (token === '(' || Object.hasOwn(functions, token)) {
        if (token !== '(' && tokens[index++] !== '(') throw new Error('Expected an opening parenthesis');
        const inner = sum();
        if (tokens[index++] !== ')') throw new Error('Expected a closing parenthesis');
        return token === '(' ? inner : values => functions[token](inner(values));
      }
      if (/^\d|^\.\d/.test(token || '')) return () => Number(token);
      if (!token || !/^[a-z]/.test(token)) throw new Error('Expected a number or name');
      names.add(token);
      return values => Object.hasOwn(values, token) ? values[token] : token === 'e' ? Math.E : NaN;
    }
    function signed() {
      const sign = tokens[index];
      if (sign === '+' || sign === '-') {
        index++;
        const value = signed();
        return values => (sign === '-' ? -1 : 1) * value(values);
      }
      const base = atom();
      if (tokens[index] !== '^') return base;
      index++;
      const exponent = signed();
      return values => base(values) ** exponent(values);
    }
    function product() {
      let value = signed();
      while (tokens[index] === '*' || tokens[index] === '/') {
        const op = tokens[index++], left = value, right = signed();
        value = values => op === '*' ? left(values) * right(values) : left(values) / right(values);
      }
      return value;
    }
    function sum() {
      let value = product();
      while (tokens[index] === '+' || tokens[index] === '-') {
        const op = tokens[index++], left = value, right = product();
        value = values => op === '+' ? left(values) + right(values) : left(values) - right(values);
      }
      return value;
    }

    try {
      const value = sum();
      return index === tokens.length ? { source, value, names } : null;
    } catch (error) {
      return null;
    }
  }

  function equations(text) {
    return text.split(/[\n;]/).flatMap(line => {
      const terms = normalize(line.split('#')[0]).split('=').map(term => term.trim());
      if (terms.length < 2 || terms.length > 16) return [];
      const parsed = terms.map(expression).filter(Boolean);
      return parsed.flatMap((left, i) => parsed.slice(i + 1).map(right => [left, right]));
    });
  }

  function close(a, b) {
    return Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) < 1e-8 * Math.max(1, Math.abs(a), Math.abs(b));
  }

  function defines(rows, name, samples) {
    return rows.some(pair => pair.some((side, i) => {
      const other = pair[1 - i];
      return side.source === name && !other.names.has(name) && samples.every(values => close(values[name], other.value(values)));
    }));
  }

  function linked(rows, a, b, sign = 1) {
    return rows.some(([left, right]) => {
      const names = new Set([...left.names, ...right.names]);
      if (names.size !== 2 || !names.has(a) || !names.has(b)) return false;
      const holds = (value, shift = 0) => {
        const state = { [a]: sign * value + shift, [b]: value };
        return close(left.value(state), right.value(state));
      };
      return [3, -7].every(value => holds(value) && !holds(value, 1));
    });
  }

  function checkElectrostatic(text) {
    const rows = equations(text);
    // Treat the two orders of differentiation as independent while checking the curl expansion.
    const fields = [
      { gradv: 3, vxy: 5, vyx: 2, vxz: 7, vzx: -3, vyz: 11, vzy: 4 },
      { gradv: -7, vxy: -4, vyx: 13, vxz: 2, vzx: 19, vyz: -2, vzy: 6 }
    ].map(v => ({ ...v, e: -v.gradv, curlex: v.vyz - v.vzy, curley: v.vzx - v.vxz, curlez: v.vxy - v.vyx }));
    const curl = ['e', 'curlex', 'curley', 'curlez'].every(name => defines(rows, name, fields));
    const commuting = [['vxy', 'vyx'], ['vxz', 'vzx'], ['vyz', 'vzy']].every(([a, b]) => linked(rows, a, b));
    const stokes = linked(rows, 'linee', 'surfacecurle');
    const zero = ['linee', 'surfacecurle'].some(name => defines(rows, name, [{ [name]: 0 }]));
    return curl && commuting && stokes && zero;
  }

  function checkFaraday(text) {
    const rows = equations(text);
    const samples = [
      { dfluxbdt: 3, surfacedtb: 3, linee: -3, surfacecurle: -3, dtb: 2, curle: -2 },
      { dfluxbdt: -7, surfacedtb: -7, linee: 7, surfacecurle: 7, dtb: 5, curle: -5 }
    ];
    const consistent = rows.every(([left, right]) => {
      const names = new Set([...left.names, ...right.names]);
      if ([...names].some(name => name !== 'e' && !Object.hasOwn(samples[0], name))) return true;
      return samples.every(state => close(left.value(state), right.value(state)));
    });
    return consistent && linked(rows, 'linee', 'dfluxbdt', -1) &&
      linked(rows, 'linee', 'surfacecurle') &&
      (linked(rows, 'dfluxbdt', 'surfacedtb') || linked(rows, 'surfacecurle', 'surfacedtb', -1)) &&
      linked(rows, 'curle', 'dtb', -1);
  }

  function circuitSamples(rl) {
    const cases = [
      { r: 3, c: 0.2, l: 0.6, vs: 12, q0: 0, i0: 0, n: 7, t: 0.4 },
      { r: 9, c: 0.5, l: 2.8, vs: 0, q0: 4, i0: 2, n: 13, t: 0.2 },
      { r: 2.5, c: 1.7, l: 0.3, vs: 16, q0: 2.6, i0: 1.1, n: 23, t: 0 },
      { r: 7.2, c: 1.1, l: 3, vs: 8, q0: 1.2, i0: 2.8, n: 5, t: 0.65 }
    ];
    return cases.map(values => {
      const { r, c, l, vs, q0, i0, n, t } = values;
      const tau = rl ? l / r : r * c;
      const decay = Math.exp(-t / tau), qmax = c * vs, imax = vs / r;
      if (rl) {
        const i = imax + (i0 - imax) * decay, didt = (vs - r * i) / l;
        return { ...values, tau, imax, i, didt, vr: r * i, vl: l * didt, phi: l * i / n, emf: -l * didt };
      }
      const q = qmax + (q0 - qmax) * decay, i = (vs - q / c) / r;
      return { ...values, tau, qmax, q, i, dqdt: i, vr: r * i, vc: q / c };
    });
  }

  function hasLoopEquation(rows, samples, rl) {
    const derivative = rl ? 'didt' : 'dqdt';
    const voltages = samples.map(({ vs, r, c, l }, k) => {
      // Use independent instantaneous states so the equation has to hold before solving the ODE.
      const q = k + 1.9, i = k + 0.8;
      const rate = rl ? (vs - r * i) / l : (vs - q / c) / r;
      return delta => rl
        ? { vs, r, l, i, vr: r * i, didt: rate + delta, vl: l * (rate + delta) }
        : { vs, r, c, q, vc: q / c, i: rate + delta, dqdt: rate + delta, vr: r * (rate + delta) };
    });
    return rows.some(([a, b]) => {
      const names = new Set([...a.names, ...b.names]);
      const hasDerivative = names.has(derivative) || names.has(rl ? 'vl' : 'i') || (!rl && names.has('vr'));
      const holds = (state, shift) => close(a.value(state(shift)), b.value(state(shift)));
      return hasDerivative && voltages.every(state => holds(state, 0) && !holds(state, 1));
    });
  }

  function checkCircuits(text) {
    const sections = text.split(/^\s*(RC|RL)\s*:?\s*$/gim);
    const rows = { rc: [], rl: [] };
    for (let i = 1; i < sections.length; i += 2) {
      rows[sections[i].toLowerCase()].push(...equations(sections[i + 1]));
    }
    return Object.entries(rows).every(([circuit, work]) => {
      const rl = circuit === 'rl', samples = circuitSamples(rl);
      const outputs = rl ? ['tau', 'imax', 'phi', 'emf', 'vr', 'vl'] : ['tau', 'qmax', 'i', 'vc', 'vr'];
      const dynamic = rl ? 'i' : 'q';
      const initial = rl ? 'i0' : 'q0';
      const derivative = rl ? 'didt' : 'dqdt';
      const expectedSamples = samples.map(({ t, r, c, l, vs, q0, i0, tau, qmax, imax, [dynamic]: response, [derivative]: rate }) =>
        ({ t, r, c, l, vs, q0, i0, tau, qmax, imax, [dynamic]: response, rate }));
      const rates = expectedSamples.map(({ [dynamic]: response, rate, ...state }) => ({ ...state, [derivative]: rate }));
      const checksUnknown = (pair, states, unknown) => {
        const [a, b] = pair;
        return states.every(state => {
          const shifted = { ...state, [unknown]: state[unknown] + 0.31 };
          return close(a.value(state), b.value(state)) && !close(a.value(shifted), b.value(shifted));
        });
      };
      const exponential = '(?:exp\\s*\\([^)]*t[^)]*\\)|e\\s*\\^\\s*\\([^)]*t[^)]*\\))';
      const integratingFactor = new RegExp(`\\b${dynamic}\\s*\\*\\s*${exponential}|${exponential}\\s*\\*\\s*${dynamic}\\b`);
      const intermediate = work.some(pair => {
        const names = new Set(pair.flatMap(side => [...side.names]));
        const transformedResponse = pair.some(side => side.names.has(dynamic) &&
          (integratingFactor.test(side.source) || /\bln\s*\(/.test(side.source)));
        return names.has(initial) && names.has('t') && transformedResponse && checksUnknown(pair, expectedSamples, dynamic);
      });
      const verifiesDerivative = work.some(pair => {
        const names = new Set(pair.flatMap(side => [...side.names]));
        return names.has(derivative) && names.has(initial) && names.has('t') && checksUnknown(pair, rates, derivative);
      });
      const cases = samples.map(state => {
        const { t, tau, qmax, imax, q0, i0 } = state;
        const decay = Math.exp(-t / tau);
        return rl
          ? { ...state, irise: imax * (1 - decay), idecay: i0 * decay }
          : { ...state, qcharge: qmax * (1 - decay), qdecay: q0 * decay };
      });
      const casesCorrect = (rl ? ['irise', 'idecay'] : ['qcharge', 'qdecay']).every(name => defines(work, name, cases));
      return hasLoopEquation(work, samples, rl) && defines(work, dynamic, expectedSamples) &&
        (intermediate || verifiesDerivative) && casesCorrect &&
        outputs.every(name => defines(work, name, samples));
    });
  }

  const graders = { electrostatic: checkElectrostatic, faraday: checkFaraday, circuits: checkCircuits };
  const proof = { notation, isCorrect: (kind, text) => graders[kind](text.slice(0, 12000)) };
  if (typeof module !== 'undefined' && module.exports) module.exports = proof;
  else window.P2ExamProof = proof;
})();
