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
          hint: 'At the midpoint, draw the field from each source before adding their x-components.',
          figure: { kind: 'charges', left: `+${a} μC`, right: `−${b} μC`, gap: `${Math.round(r * 100)} cm` },
          challenge: number('Signed net field at x = three times the midpoint distance from the origin', 'N/C',
            e1 / 9 - e2, 'Eₓ = k|q₁|/(3r)² − k|q₂|/r², where r is the midpoint distance'),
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
          hint: 'For uniform charge density, enclosed charge scales with the volume inside the Gaussian surface.',
          figure: { kind: 'sphere' },
          challenge: number('Radius inside the sphere where the field magnitude equals the field magnitude at 2R', 'cm',
            radius * 25, 'Set kQr/R³ = kQ/(2R)² to find r = R/4'),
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
          hint: 'Add the signed potentials as scalars, then multiply by the test charge to find its energy.',
          challenge: number('Distance from the positive source alone where its potential equals the net potential at P', 'm',
            k * a * 1e-6 / v, 'r = kq₁/V<sub>P</sub>'),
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
          hint: 'Conservation of energy gives ΔK = −qΔV. Remember to convert from electronvolts to joules for speed.',
          challenge: number('Additional potential rise the proton could climb from C before coming to rest', 'V',
            drop - rise, 'ΔV<sub>max</sub> = K<sub>C</sub>/e = ΔV<sub>drop</sub> − ΔV<sub>rise</sub>'),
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
          hint: 'In series, the capacitors have the same charge. Their voltage drops add to the battery voltage.',
          figure: { kind: 'circuit', source: `${v} V`, components: [['C', `${c1} μF`], ['C', `${c2} μF`]] },
          challenge: number('Percent increase in total stored energy if the same two capacitors are wired in parallel across the same battery', '%',
            100 * ((c1 + c2) / eq - 1), '100[U<sub>parallel</sub>/U<sub>series</sub> − 1] = 100[(C₁ + C₂)/C<sub>eq</sub> − 1]'),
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
          hint: 'No charge can flow onto or off the disconnected capacitor as the dielectric slides in.',
          challenge: number('Voltage if the battery is reconnected with the dielectric in, then disconnected before the dielectric is removed', 'V',
            dielectric * v, 'The reconnected battery sets Q = κC₀V₀. After disconnecting and removing the dielectric, V = Q/C₀'),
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
          hint: 'Treat the internal resistance as a second resistor in series with the load.',
          figure: { kind: 'circuit', source: `${emf} V`, components: [['R', `${r} Ω internal`], ['R', `${load} Ω load`]] },
          challenge: number('Maximum power deliverable to any replacement resistive load', 'W',
            emf ** 2 / (4 * r), 'P(R) = ε²R/(R + r)² peaks at R = r, so P<sub>max</sub> = ε²/(4r)'),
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
          hint: 'First convert the area to square metres and use R = ρL/A.',
          challenge: number('Length of a replacement wire of the same material and volume that draws twice the original power', 'm',
            length / Math.SQRT2, 'At fixed wire volume, A ∝ 1/L and R ∝ L². Doubling P at fixed V halves R, so L′ = L/√2'),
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
          hint: 'Current decays exponentially while the capacitor voltage approaches the battery voltage.',
          figure: { kind: 'circuit', source: `${v} V`, components: [['R', `${r} kΩ`], ['C', `${cap} μF`]] },
          challenge: number('Time after closing the switch for the capacitor to reach 90% of its final charge', 's',
            tau * Math.log(10), 'From 0.90 = 1 − e<sup>−t/τ</sup>, t = τ ln 10'),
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
          hint: 'Use the junction rule. Treat current from either rail to the junction as positive.',
          figure: { kind: 'junction', high: `${hi} V`, low: `${lo} V`, resistances: [`${r1} Ω`, `${r2} Ω`, `${load} Ω`] },
          challenge: number('Resistance to ground that would hold the junction at half the higher rail voltage', 'Ω',
            (hi / 2) / ((hi / 2) / r1 + (lo - hi / 2) / r2), 'At V = V<sub>high</sub>/2, R<sub>load</sub> = V/[(V<sub>high</sub> − V)/R₁ + (V<sub>low</sub> − V)/R₂]'),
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
          hint: 'Use the right-hand rule for a positive charge first. The magnetic force supplies centripetal acceleration.',
          figure: { kind: 'electron' },
          challenge: number('Distance parallel to the field traveled in one orbit if the velocity instead makes a 60° angle with the field at the same speed', 'm',
            v * 0.5 * 2 * Math.PI * electronMass / (protonCharge * b), 'Pitch = v cos 60° × 2πmₑ/(|q|B)'),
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
          hint: 'The angle is measured from the moment vector. Use sine for the cross product and cosine for the dot product.',
          figure: { kind: 'moment', theta },
          challenge: number('External work to rotate the coil slowly from its initial orientation to a moment directly opposite the field at fixed current', 'J',
            moment * b * (1 + Math.cos(angle)), 'W = U(180°) − U(θ) = μB(1 + cos θ)'),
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
          hint: 'Draw the circular field around each wire using the right-hand rule. The midpoint is d/2 from either wire.',
          figure: { kind: 'wires', first: `${i1} A`, second: `${i2} A`, gap: `${Math.round(d * 100)} cm`, opposite },
          challenge: number('Distance from the first wire to the point on the line through both wires where the net magnetic field is zero', 'cm',
            100 * d * i1 / (opposite ? i2 - i1 : i1 + i2),
            opposite ? 'Set I₁/x = I₂/(x + d) on the far side of the weaker wire, giving x = dI₁/(I₂ − I₁)'
                     : 'Set I₁/x = I₂/(d − x) between the wires, giving x = dI₁/(I₁ + I₂)'),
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
          hint: 'Use turns per metre in the long-solenoid field equation. The field is normal to each turn.',
          challenge: number('Magnetic energy stored inside the solenoid per unit of its length', 'J/m',
            b ** 2 * Math.PI * r ** 2 / (2 * mu0), 'U/ℓ = [B²/(2μ₀)]πr²'),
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
          prompt: `A ${n}-turn square coil, ${side} m on a side with resistance ${r} Ω, sits in a uniform field normal to the coil and pointing out of the page. The field rises linearly from ${start} T to ${end} T in ${time} s. Ignore self-inductance.`,
          hint: 'Find the flux change through one turn first. For the direction, ask which field would oppose the change.',
          figure: { kind: 'coil', side: `${side} m` },
          challenge: number('Energy dissipated if the same field change occurs at constant rate in half the stated time', 'J',
            2 * emf ** 2 * time / r, 'The EMF doubles, so U = (2ε)²(Δt/2)/R'),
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
          hint: 'The bar increases the loop area by ℓv per second. Lenz’s law sets the current direction.',
          figure: { kind: 'rails', gap: `${length} m`, speed: `${v} m/s` },
          challenge: number('Work done by the external force to move the bar another 0.75 m at constant speed', 'J',
            0.75 * i * length * b, 'W = (IℓB)(0.75 m)'),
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
          hint: 'Use Kirchhoff’s loop rule for the initial slope and the RL exponential for the rising current.',
          figure: { kind: 'circuit', source: `${v} V`, components: [['R', `${r} Ω`], ['L', `${l} H`]] },
          challenge: number('Time after switching on when the inductor first stores half its final energy', 's',
            -l / r * Math.log(1 - 1 / Math.SQRT2), 'U/U<sub>∞</sub> = (I/I<sub>∞</sub>)². Set 1 − e<sup>−t/τ</sup> = 1/√2, so t = −τ ln(1 − 1/√2)'),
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
          hint: 'The product MI gives flux linkage, the sum of the flux through all secondary turns.',
          challenge: number('Duration of the same linear primary current change if the induced EMF magnitude must be 0.50 V', 's',
            m * change / 0.5, 'Δt = M|ΔI₁|/|ε₂|'),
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
          hint: 'Combine the signed inductive and capacitive reactances before using the impedance. Convert peak voltage to RMS for power.',
          figure: { kind: 'circuit', source: 'AC', components: [['R', `${r} Ω`], ['L', `${l} H`], ['C', `${cap} μF`]] },
          challenge: number('Replacement capacitance that would tune the circuit to resonance at the stated drive frequency', 'μF',
            1e6 / (omega ** 2 * l), 'Set ωL = 1/(ωC) and convert C = 1/(ω²L) to μF'),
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
          hint: 'At resonance the reactances cancel in the impedance. Each reactive component still has its own voltage drop.',
          figure: { kind: 'circuit', source: 'AC', components: [['R', `${r} Ω`], ['L', `${l} H`], ['C', `${show(cap * 1e6)} μF`]] },
          challenge: number('Average power consumed if the drive frequency is doubled and its RMS voltage stays fixed', 'W',
            v ** 2 * r / (r ** 2 + (1.5 * omega * l) ** 2),
            'At 2ω₀, X = 2ω₀L − 1/(2ω₀C) = 1.5ω₀L. Then P = V<sub>rms</sub>²R/(R² + X²)'),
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
          hint: 'Use the peak fields for the wave amplitude relation and the time average for intensity and pressure.',
          challenge: number('Average force if the surface instead absorbs 35% of the light and reflects the rest', 'N',
            1.65 * intensity * area / c, 'F = [0.35 + 2(0.65)]IA/c'),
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
          hint: 'Use Ampère–Maxwell with a circular path and count only the changing electric flux inside the path.',
          figure: { kind: 'plates' },
          challenge: number('Radius inside the plate area where the magnetic field magnitude equals its value at 3R', 'cm',
            100 * r / 3, 'Inside, B = μ₀I<sub>d</sub>r/(2πR²). Outside, B(3R) = μ₀I<sub>d</sub>/(6πR). Equate them to get r = R/3'),
          parts: [
            number('Displacement current through the full plate area', 'A', i, 'I<sub>d</sub> = ε₀πR²(dE/dt)'),
            number('Magnetic field magnitude in the gap at radius R/2', 'T', mu0 * i / (4 * Math.PI * r), 'B = μ₀(I<sub>d</sub>/4)/[2π(R/2)] (one quarter of the plate area)'),
            number('Magnetic field magnitude in the gap plane at radius 2R', 'T', mu0 * i / (4 * Math.PI * r), 'B = μ₀I<sub>d</sub>/[2π(2R)] (the full plate area)')
          ]
        };
      }
    ]
  };

  function build(topics, count, shuffle, difficulty = 1) {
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
      const { hint, challenge, parts, ...item } = question;
      return {
        ...item, topic,
        hint: difficulty === 0 ? hint : '',
        setupStep: difficulty === 2 ? parts[0] : null,
        parts: difficulty === 2 ? [...parts.slice(1), challenge] : parts
      };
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

  const examDuration = count => count * 10 * 60 * 1000;
  const exam = { build, isCorrect, formatTime, examDuration };
  if (typeof module !== 'undefined' && module.exports) module.exports = exam;
  else window.P2Exam = exam;
})();
