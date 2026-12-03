// Final-style problems keyed by the topic IDs in data.js. Answers use the
// unit shown on the input. Keep each solution in the same order as its parts.
(() => {
  const k = 8.99e9, eps0 = 8.854e-12, mu0 = 4 * Math.PI * 1e-7, c = 3e8;
  const protonCharge = 1.602e-19, protonMass = 1.673e-27, electronMass = 9.109e-31;
  const int = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
  const show = value => String(Number(value.toPrecision(5))).replace(/-/g, '−');

  function number(label, unit, answer, formula) {
    const value = show(answer).replace(/e([+−]\d+)$/, ' × 10<sup>$1</sup>');
    return { label, unit, answer, solution: `${formula} ≈ ${value} ${unit}` };
  }

  function choice(label, options, answer, why) {
    return { label, options, answer, solution: `${options[answer]}. ${why}` };
  }

  const problems = {
    efield: [
      () => {
        const a = int(2, 8), b = int(2, 8), q = int(1, 5), r = int(10, 35) / 100;
        const e1 = k * a * 1e-6 / r ** 2, e2 = k * b * 1e-6 / r ** 2;
        return {
          prompt: `A +${a} μC charge is at x = 0 and a −${b} μC charge is at x = ${2 * Math.round(r * 100)} cm. A −${q} μC test charge is halfway between them. Use k = 8.99 × 10<sup>9</sup> N·m²/C².`,
          parts: [
            number('Signed x-component of the field from the positive source', 'N/C', e1, 'E₁ₓ = k|q₁|/r² (away from the positive source)'),
            number('Signed x-component of the net field', 'N/C', e1 + e2, 'Eₓ = E₁ₓ + k|q₂|/r² (toward the negative source)'),
            number('Signed x-component of the force on the test charge', 'N', -q * 1e-6 * (e1 + e2), 'Fₓ = q<sub>test</sub>Eₓ')
          ]
        };
      },
      () => {
        const radius = int(8, 24) / 100, q = int(2, 15) * 1e-9;
        return {
          prompt: `An insulating sphere of radius ${Math.round(radius * 100)} cm has ${show(q * 1e9)} nC uniformly spread through its volume. Use k = 8.99 × 10<sup>9</sup> N·m²/C² and ε₀ = 8.854 × 10<sup>−12</sup> C²/(N·m²).`,
          parts: [
            number('Enclosed charge at r = R/2', 'nC', q * 1e9 / 8, 'Q<sub>enc</sub> = Q(r/R)³'),
            number('Outward electric flux through a concentric sphere at r = R/2', 'N·m²/C', q / (8 * eps0), 'Φ = Q<sub>enc</sub>/ε₀'),
            number('Field magnitude at r = R/2', 'N/C', k * q / (2 * radius ** 2), 'E = kQ<sub>enc</sub>/(R/2)²'),
            number('Field magnitude at r = 2R', 'N/C', k * q / (2 * radius) ** 2, 'E = kQ/(2R)²')
          ]
        };
      }
    ],
    potential: [
      () => {
        const a = int(4, 9), b = int(1, 3), q = int(1, 6), r = int(12, 32) / 100;
        const v = k * 1e-6 * (a - b / 2) / r;
        return {
          prompt: `Point P is ${Math.round(r * 100)} cm from a +${a} μC source and ${2 * Math.round(r * 100)} cm from a −${b} μC source. A −${q} μC test charge is at P. Take the potential at infinity as zero and use k = 8.99 × 10<sup>9</sup> N·m²/C².`,
          parts: [
            number('Electric potential at P', 'V', v, 'V = k(q₁/r₁ + q₂/r₂)'),
            number('Potential energy of the test charge at P', 'J', -q * 1e-6 * v, 'U = q<sub>test</sub>V'),
            number('Work done by the electric field as the test charge moves from P to infinity', 'J', -q * 1e-6 * v, 'W = U<sub>P</sub> − U<sub>∞</sub>')
          ]
        };
      },
      () => {
        const drop = 50 * int(4, 24), rise = 25 * int(1, 7);
        const energy = protonCharge * drop;
        return {
          prompt: `A proton released from rest at A travels to B through a potential drop of ${drop} V, then climbs ${rise} V from B to C. Use e = 1.602 × 10<sup>−19</sup> C and mₚ = 1.673 × 10<sup>−27</sup> kg.`,
          parts: [
            number('Kinetic energy at B', 'eV', drop, 'K<sub>B</sub> = −eΔV<sub>AB</sub> (1 eV per volt)'),
            number('Speed at B', 'm/s', Math.sqrt(2 * energy / protonMass), 'v<sub>B</sub> = √(2K<sub>B</sub>/mₚ)'),
            number('Speed at C', 'm/s', Math.sqrt(2 * (energy - protonCharge * rise) / protonMass), 'v<sub>C</sub> = √[2(K<sub>B</sub> − eΔV<sub>BC</sub>)/mₚ]')
          ]
        };
      }
    ],
    capacitance: [
      () => {
        const c1 = int(2, 8), c2 = int(9, 20), v = int(6, 24);
        const eq = c1 * c2 / (c1 + c2), q = eq * v;
        return {
          prompt: `A ${c1} μF capacitor and a ${c2} μF capacitor are connected in series across a ${v} V battery.`,
          parts: [
            number('Equivalent capacitance', 'μF', eq, 'C<sub>eq</sub> = 1/(1/C₁ + 1/C₂)'),
            number('Magnitude of charge on each capacitor', 'μC', q, 'Q = C<sub>eq</sub>V'),
            number(`Voltage across the ${c1} μF capacitor`, 'V', q / c1, 'V₁ = Q/C₁'),
            number('Total stored energy', 'μJ', eq * v ** 2 / 2, 'U = C<sub>eq</sub>V²/2')
          ]
        };
      },
      () => {
        const cap = int(2, 12), v = int(6, 32), dielectric = int(2, 6);
        return {
          prompt: `An air-filled ${cap} μF capacitor is charged to ${v} V and disconnected. A dielectric with κ = ${dielectric} then fills the gap completely.`,
          parts: [
            number('Charge after insertion', 'μC', cap * v, 'Q = C₀V₀ (fixed after disconnecting)'),
            number('Voltage after insertion', 'V', v / dielectric, 'V = Q/(κC₀) = V₀/κ'),
            number('Stored energy after insertion', 'μJ', cap * v ** 2 / (2 * dielectric), 'U = Q²/(2κC₀)')
          ]
        };
      }
    ],
    current: [
      () => {
        const emf = int(6, 18), r = int(2, 9) / 10, load = int(3, 15);
        const i = emf / (r + load);
        return {
          prompt: `A battery with EMF ${emf} V and internal resistance ${r} Ω supplies a ${load} Ω load.`,
          parts: [
            number('Circuit current', 'A', i, 'I = ε/(R + r)'),
            number('Battery terminal voltage', 'V', emf - i * r, 'V<sub>term</sub> = ε − Ir'),
            number('Power delivered to the load', 'W', i ** 2 * load, 'P<sub>load</sub> = I²R'),
            number('Power dissipated inside the battery', 'W', i ** 2 * r, 'P<sub>int</sub> = I²r')
          ]
        };
      },
      () => {
        const length = int(4, 18), area = int(2, 8) / 10, v = int(8, 24);
        const resistance = 1.1 * length / area;
        return {
          prompt: `A nichrome wire of length ${length} m and cross-sectional area ${area} mm² is connected to a fixed ${v} V supply. Its resistivity is 1.10 × 10<sup>−6</sup> Ω·m. Ignore heating effects on resistivity.`,
          parts: [
            number('Wire resistance', 'Ω', resistance, 'R = ρL/A (1 mm² = 10<sup>−6</sup> m²)'),
            number('Current density in the wire', 'A/mm²', v / (resistance * area), 'J = I/A = V/(RA)'),
            number('Power if the wire is cut in half and one half is connected to the same supply', 'W', 2 * v ** 2 / resistance, 'P = V²/(R/2)')
          ]
        };
      }
    ],
    dc: [
      () => {
        const r = int(2, 15), cap = 20 * int(3, 12), v = int(5, 18);
        const time = int(5, 25) / 10, tau = r * cap / 1000, decay = Math.exp(-time / tau);
        return {
          prompt: `An initially uncharged ${cap} μF capacitor charges through a ${r} kΩ resistor from a ${v} V ideal battery. Evaluate the circuit at t = ${time} s after the switch closes.`,
          parts: [
            number('Time constant', 's', tau, 'τ = RC'),
            number('Capacitor voltage at the stated time', 'V', v * (1 - decay), 'V<sub>C</sub> = ε(1 − e<sup>−t/τ</sup>)'),
            number('Current at the stated time', 'mA', v / r * decay, 'I = (ε/R)e<sup>−t/τ</sup>'),
            number('Capacitor charge at steady state', 'μC', cap * v, 'Q<sub>∞</sub> = Cε')
          ]
        };
      },
      () => {
        const hi = int(12, 21), lo = int(3, 8), r1 = int(2, 5), r2 = int(5, 9), load = int(16, 30);
        const v = (hi / r1 + lo / r2) / (1 / r1 + 1 / r2 + 1 / load);
        return {
          prompt: `A junction connects to a ${hi} V rail through ${r1} Ω, a ${lo} V rail through ${r2} Ω, and ground (0 V) through ${load} Ω. Both rail voltages are given relative to ground.`,
          parts: [
            number('Junction voltage relative to ground', 'V', v, `From (${hi} − V)/${r1} + (${lo} − V)/${r2} = V/${load}, V`),
            number('Signed current from the higher-voltage rail toward the junction', 'A', (hi - v) / r1, `I₁ = (${hi} − V)/${r1}`),
            number('Signed current from the lower-voltage rail toward the junction', 'A', (lo - v) / r2, `I₂ = (${lo} − V)/${r2}`),
            number('Power dissipated by the resistor to ground', 'W', v ** 2 / load, 'P = V²/R<sub>load</sub>')
          ]
        };
      }
    ],
    bforce: [
      () => {
        const v = int(2, 12) * 1e6, b = int(3, 24) / 1000;
        const f = protonCharge * v * b;
        return {
          prompt: `An electron enters a uniform ${show(b)} T magnetic field which points out of the page. It initially travels to the right at ${show(v / 1e6)} × 10<sup>6</sup> m/s. Use |q| = 1.602 × 10<sup>−19</sup> C and mₑ = 9.109 × 10<sup>−31</sup> kg.`,
          parts: [
            number('Magnetic force magnitude', 'N', f, '|F| = |q|vB'),
            choice('Initial force direction', ['Up the page', 'Down the page'], 0, 'v × B points down. The negative charge reverses the force.'),
            number('Orbit radius', 'm', electronMass * v ** 2 / f, 'r = mₑv²/|F|'),
            number('Orbital period', 's', 2 * Math.PI * electronMass / (protonCharge * b), 'T = 2πmₑ/(|q|B)')
          ]
        };
      },
      () => {
        const turns = 10 * int(2, 8), side = int(6, 18) / 100, i = int(2, 7);
        const b = int(15, 65) / 100, theta = 15 * int(1, 5), moment = turns * i * side ** 2;
        const angle = theta * Math.PI / 180;
        return {
          prompt: `A square ${turns}-turn coil with sides of ${Math.round(side * 100)} cm carries ${i} A. Its magnetic moment (area normal by the right-hand rule) makes an angle of ${theta}° with a uniform ${b} T field.`,
          parts: [
            number('Magnetic dipole moment magnitude', 'A·m²', moment, 'μ = NIA'),
            number('Magnetic torque magnitude', 'N·m', moment * b * Math.sin(angle), 'τ = μB sin θ'),
            number('Potential energy relative to a perpendicular moment', 'J', -moment * b * Math.cos(angle), 'U = −μB cos θ')
          ]
        };
      }
    ],
    bsource: [
      () => {
        const i1 = int(3, 12), i2 = int(14, 25), d = int(4, 20) / 100;
        const opposite = int(0, 1);
        return {
          prompt: `Two long parallel wires ${Math.round(d * 100)} cm apart carry ${i1} A and ${i2} A in ${opposite ? 'opposite directions' : 'the same direction'}. Use μ₀ = 4π × 10<sup>−7</sup> T·m/A.`,
          parts: [
            number('Field from the first wire at the second wire', 'T', mu0 * i1 / (2 * Math.PI * d), 'B₁ = μ₀I₁/(2πd)'),
            number('Net field magnitude halfway between the wires', 'T', mu0 * (opposite ? i2 + i1 : i2 - i1) / (Math.PI * d), `B = μ₀(I₂ ${opposite ? '+' : '−'} I₁)/[2π(d/2)]`),
            number('Force per unit length on the second wire', 'N/m', mu0 * i1 * i2 / (2 * Math.PI * d), 'F/L = I₂B₁'),
            choice('Interaction between the wires', ['Attract', 'Repel'], opposite, 'Parallel currents attract. Antiparallel currents repel.')
          ]
        };
      },
      () => {
        const n = 100 * int(5, 15), length = int(30, 80) / 100;
        const r = int(1, 3) / 100, i = int(2, 10), b = mu0 * n * i / length;
        return {
          prompt: `An ideal long air-core solenoid has ${n} turns over ${Math.round(length * 100)} cm, a ${Math.round(r * 100)} cm radius and a current of ${i} A. Use μ₀ = 4π × 10<sup>−7</sup> T·m/A.`,
          parts: [
            number('Turns per metre', 'm⁻¹', n / length, 'n = N/ℓ'),
            number('Magnetic field magnitude inside', 'T', b, 'B = μ₀nI'),
            number('Magnetic flux magnitude through one turn', 'Wb', b * Math.PI * r ** 2, 'Φ = Bπr²')
          ]
        };
      }
    ],
    induction: [
      () => {
        const n = 10 * int(3, 9), side = int(15, 28) / 100, r = int(15, 40) / 10;
        const start = int(10, 25) / 100, end = int(45, 75) / 100, time = int(15, 40) / 100;
        const flux = side ** 2 * (end - start), emf = n * flux / time;
        return {
          prompt: `A ${n}-turn square coil, ${side} m on a side with resistance ${r} Ω, sits in a uniform field normal to the coil and pointing out of the page. The field rises from ${start} T to ${end} T in ${time} s. Ignore self-inductance.`,
          parts: [
            number('Flux increase through one turn', 'Wb', flux, `ΔΦ = AΔB = (${side} m)²(${end} T − ${start} T)`),
            number('Average induced EMF magnitude', 'V', emf, `|ε| = NΔΦ/Δt = ${n}(${show(flux)} Wb)/(${time} s)`),
            number('Average induced current magnitude', 'A', emf / r, `I = |ε|/R = (${show(emf)} V)/(${r} Ω)`),
            choice('Induced current as seen on the page', ['Clockwise', 'Counterclockwise'], 0, 'Lenz’s law requires a field into the page to oppose the increase in outward flux.')
          ]
        };
      },
      () => {
        const length = int(20, 45) / 100, b = int(15, 65) / 100;
        const v = int(2, 8), r = int(2, 9), emf = b * length * v, i = emf / r;
        return {
          prompt: `A vertical conducting bar slides right at ${v} m/s along horizontal rails ${length} m apart. The rails are connected at the left and the bar closes the circuit on the right. The field is ${b} T into the page and the total circuit resistance is ${r} Ω. Ignore self-inductance.`,
          parts: [
            number('Motional EMF magnitude', 'V', emf, '|ε| = Bℓv'),
            number('Current magnitude', 'A', i, 'I = |ε|/R'),
            choice('Current around the loop as seen on the page', ['Clockwise', 'Counterclockwise'], 1, 'The growing inward flux induces an outward field, made by a counterclockwise current.'),
            number('Magnetic force magnitude on the sliding bar', 'N', i * length * b, '|F| = IℓB (the force points left)')
          ]
        };
      }
    ],
    inductance: [
      () => {
        const l = int(2, 9) / 10, r = int(5, 20), v = int(6, 24);
        return {
          prompt: `An ideal ${v} V battery is switched onto a ${l} H inductor in series with a ${r} Ω resistor. Initially there is no current.`,
          parts: [
            number('Time constant', 's', l / r, 'τ = L/R'),
            number('Initial rate of increase in current', 'A/s', v / l, 'dI/dt = (ε − IR)/L at I = 0'),
            number('Current after one time constant', 'A', v / r * (1 - Math.exp(-1)), 'I(τ) = (ε/R)(1 − e<sup>−1</sup>)'),
            number('Steady-state energy stored in the inductor', 'J', l * (v / r) ** 2 / 2, 'U = L(ε/R)²/2')
          ]
        };
      },
      () => {
        const n = 10 * int(4, 16), m = int(10, 60) / 1000;
        const i = int(2, 6), change = int(1, 4), time = int(10, 50) / 100;
        return {
          prompt: `A primary coil and a ${n}-turn open secondary have mutual inductance ${Math.round(m * 1000)} mH. The primary current grows linearly from ${i} A to ${i + change} A in ${time} s. The primary flux is the same through each secondary turn.`,
          parts: [
            number('Initial flux linkage of the secondary', 'Wb·turn', m * i, 'N₂Φ₂ = MI₁'),
            number('Increase in flux through one secondary turn', 'Wb', m * change / n, 'ΔΦ₂ = MΔI₁/N₂'),
            number('Induced EMF magnitude across the open secondary', 'V', m * change / time, '|ε₂| = M|ΔI₁|/Δt')
          ]
        };
      }
    ],
    ac: [
      () => {
        const r = int(20, 65), l = int(2, 8) / 100, cap = 10 * int(3, 9);
        const omega = 100 * int(2, 8) + 25, v = int(5, 14) * 10;
        const x = omega * l - 1 / (omega * cap * 1e-6), z = Math.hypot(r, x);
        return {
          prompt: `A series RLC circuit with R = ${r} Ω, L = ${l} H and C = ${cap} μF is driven at ${omega} rad/s with a peak source voltage of ${v} V.`,
          parts: [
            number('Impedance magnitude', 'Ω', z, 'Z = √[R² + (ωL − 1/(ωC))²]'),
            number('RMS current', 'A', v / (Math.SQRT2 * z), 'I<sub>rms</sub> = V<sub>peak</sub>/(√2 Z)'),
            number('Average power consumed', 'W', (v / (Math.SQRT2 * z)) ** 2 * r, 'P<sub>av</sub> = I<sub>rms</sub>²R'),
            choice('Current phase relative to the source voltage', ['Leads', 'Lags'], x > 0 ? 1 : 0, 'The sign of ωL − 1/(ωC) determines the phase. Current lags for positive reactance and leads for negative reactance.')
          ]
        };
      },
      () => {
        const r = int(16, 52), l = int(6, 24) / 100, cap = int(2, 12) * 1e-5, v = int(6, 16) * 10;
        const omega = 1 / Math.sqrt(l * cap), i = v / r;
        return {
          prompt: `A series RLC circuit has R = ${r} Ω, L = ${l} H and C = ${show(cap * 1e6)} μF. An AC source with ${v} V RMS drives it at resonance.`,
          parts: [
            number('Resonant frequency', 'Hz', omega / (2 * Math.PI), 'f₀ = 1/(2π√LC)'),
            number('RMS current at resonance', 'A', i, 'At resonance X<sub>L</sub> = X<sub>C</sub>, so I<sub>rms</sub> = V<sub>rms</sub>/R'),
            number('RMS voltage across the inductor', 'V', i * omega * l, 'V<sub>L,rms</sub> = I<sub>rms</sub>ω₀L')
          ]
        };
      }
    ],
    maxwell: [
      () => {
        const e = int(6, 28) * 100, area = int(2, 25) * 1e-4;
        const intensity = c * eps0 * e ** 2 / 2;
        return {
          prompt: `A sinusoidal plane wave travels in vacuum with a peak electric field of ${e} V/m. It falls normally on a perfectly reflecting surface of area ${show(area * 1e4)} cm². Use c = 3.00 × 10<sup>8</sup> m/s and ε₀ = 8.854 × 10<sup>−12</sup> C²/(N·m²).`,
          parts: [
            number('Peak magnetic field', 'T', e / c, 'B<sub>max</sub> = E<sub>max</sub>/c'),
            number('Time-averaged intensity', 'W/m²', intensity, 'I = cε₀E<sub>max</sub>²/2'),
            number('Average radiation pressure', 'Pa', 2 * intensity / c, 'p = 2I/c for reflection'),
            number('Average force magnitude on the surface', 'N', 2 * intensity * area / c, 'F = pA')
          ]
        };
      },
      () => {
        const r = int(3, 12) / 100, rate = int(3, 25) * 1e11;
        const i = eps0 * Math.PI * r ** 2 * rate;
        return {
          prompt: `A charging circular parallel-plate capacitor has plate radius R = ${Math.round(r * 100)} cm. The uniform electric field in the gap is rising at ${show(rate / 1e11)} × 10<sup>11</sup> (V/m)/s. Treat the field as zero outside the plate area. Use ε₀ = 8.854 × 10<sup>−12</sup> C²/(N·m²) and μ₀ = 4π × 10<sup>−7</sup> T·m/A.`,
          parts: [
            number('Displacement current through the full plate area', 'A', i, 'I<sub>d</sub> = ε₀πR²(dE/dt)'),
            number('Magnetic field magnitude in the gap at radius R/2', 'T', mu0 * i / (4 * Math.PI * r), 'B = μ₀(I<sub>d</sub>/4)/[2π(R/2)] (one quarter of the plate area)'),
            number('Magnetic field magnitude in the gap plane at radius 2R', 'T', mu0 * i / (4 * Math.PI * r), 'B = μ₀I<sub>d</sub>/[2π(2R)] (the full plate area)')
          ]
        };
      }
    ]
  };

  function build(topics, count, shuffle) {
    const order = shuffle(topics);
    const forms = new Map(topics.map(topic => [topic.id, shuffle(problems[topic.id])]));
    const seen = new Set();
    return Array.from({ length: count }, (_, index) => {
      const topic = order[index % order.length];
      const variants = forms.get(topic.id);
      const make = variants[Math.floor(index / order.length) % variants.length];
      let question;
      do { question = make(); } while (seen.has(question.prompt));
      seen.add(question.prompt);
      return { ...question, topic };
    });
  }

  function isCorrect(part, response) {
    if (part.options) return response === String(part.answer);
    const text = response.trim().replace(/−/g, '-');
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(text)) return false;
    const value = Number(text);
    const tolerance = Math.abs(part.answer) * 0.02;
    return value >= part.answer - tolerance && value <= part.answer + tolerance;
  }

  function formatTime(ms) {
    const seconds = Math.ceil(Math.max(0, ms) / 1000);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  }

  const exam = { build, isCorrect, formatTime, questionTime: 10 * 60 * 1000 };
  if (typeof module !== 'undefined' && module.exports) module.exports = exam;
  else window.P2Exam = exam;
})();
