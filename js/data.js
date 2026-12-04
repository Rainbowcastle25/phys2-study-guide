// All study content lives here. Every page renders from this one file, so a
// fix made here shows up in the guide, formula sheet, flashcards, practice
// exam and election game at the same time.
// Strings may contain HTML (sub/sup) and are trusted, hand-written content.
// In formulas, letters render italic as variables; wrap words and units that
// should stay upright in <span class="u">…</span>.

window.P2 = {
contributors: [
  { name: 'David Peine', role: 'Author', did: 'Wrote the topic summaries, worked examples, question bank and the election game; built the site and the inductance simulators.' },
  { name: 'Xavier Robles', role: 'Contributor', did: 'Wrote many practice problems, added YouTube links, and found content for the site.' },
  { name: 'Aden Soto', role: 'Contributor', did: 'Wrote extra practice problems, tested the site, and found content for the site.' },
  { name: 'Malachi Tomasini', role: 'Contributor', did: 'Tested the site and fact-checked the physics content.' }
],

strategy: [
  ['Sketch', 'Draw the charges, wires or loops. Mark directions and a coordinate axis.'],
  ['Pick the law', 'Symmetry? Gauss or Ampère. Changing flux? Faraday. Circuit? Kirchhoff.'],
  ['Signs first', 'Decide directions (right-hand rule, Lenz) before you do any arithmetic.'],
  ['Solve symbolically', 'Plug numbers in last; it makes limiting cases easy to check.'],
  ['Check', 'Units, limiting cases (r → ∞, t → ∞), and whether the size is reasonable.']
],

constants: [
  ['k = 1/(4πε<sub>0</sub>)', '8.99 × 10<sup>9</sup> N·m²/C²'],
  ['ε<sub>0</sub>', '8.854 × 10<sup>−12</sup> C²/(N·m²)'],
  ['μ<sub>0</sub>', '4π × 10<sup>−7</sup> T·m/A'],
  ['e', '1.602 × 10<sup>−19</sup> C'],
  ['m<sub>e</sub>', '9.109 × 10<sup>−31</sup> kg'],
  ['m<sub>p</sub>', '1.673 × 10<sup>−27</sup> kg'],
  ['c = 1/√(μ<sub>0</sub>ε<sub>0</sub>)', '3.00 × 10<sup>8</sup> m/s'],
  ['1 <span class="u">eV</span>', '1.602 × 10<sup>−19</sup> J']
],

topics: [
// ---------------------------------------------------------------- 1
{ id: 'efield', title: 'Electric fields & forces', district: 'Coulomb Heights', ev: 10, sim: 'gauss.html',
  summary: [
    'Charge is quantized (multiples of e) and conserved. Like charges repel, unlike attract.',
    'Coulomb\'s law gives the force between point charges; forces from several charges add as <b>vectors</b> (superposition).',
    'The electric field <b>E = F/q<sub>0</sub></b> is the force per unit positive test charge. It exists whether or not a test charge is there.',
    'Field lines start on + charges and end on − charges. Their density shows |E|; they never cross.',
    'Gauss\'s law links the flux through any closed surface to the charge enclosed. With symmetry (sphere, line, plane) it gives E in one line.',
    'In electrostatic equilibrium a conductor has E = 0 inside, all excess charge on its surface, and E ⊥ surface just outside.'
  ],
  formulas: [
    ['F = k|q<sub>1</sub>q<sub>2</sub>|/r²', 'Coulomb\'s law (magnitude)'],
    ['<b>E</b> = <b>F</b>/q<sub>0</sub>', 'Definition of the electric field'],
    ['E = k|q|/r²', 'Point charge; points away from +, toward −'],
    ['Φ<sub>E</sub> = ∮<b>E</b>·d<b>A</b> = Q<sub>encl</sub>/ε<sub>0</sub>', 'Gauss\'s law'],
    ['E = λ/(2πε<sub>0</sub>r)', 'Infinite line of charge'],
    ['E = σ/(2ε<sub>0</sub>)', 'Infinite sheet of charge'],
    ['E = σ/ε<sub>0</sub>', 'Just outside a conductor'],
    ['E = kQr/R³ (r < R)', 'Inside a uniformly charged solid sphere'],
    ['<b>τ</b> = <b>p</b> × <b>E</b>, U = −<b>p</b>·<b>E</b>', 'Dipole p = qd in a uniform field']
  ],
  example: {
    prompt: 'q<sub>1</sub> = +3.0 μC sits at x = 0 and q<sub>2</sub> = −5.0 μC at x = 0.40 m. Find E at x = 0.20 m.',
    steps: [
      ['r² = (0.20 m)² = 0.040 m²', 'both charges are 0.20 m from the point'],
      ['E<sub>1</sub> = k(3.0 × 10<sup>−6</sup>)/0.040 = 6.74 × 10<sup>5</sup> N/C → +x', 'q<sub>1</sub> is positive, so E<sub>1</sub> points <b>away</b> from it'],
      ['E<sub>2</sub> = k(5.0 × 10<sup>−6</sup>)/0.040 = 1.12 × 10<sup>6</sup> N/C → +x', 'q<sub>2</sub> is negative, so E<sub>2</sub> points <b>toward</b> it'],
      ['E = E<sub>1</sub> + E<sub>2</sub>', 'same direction, so the magnitudes add']
    ],
    answer: 'E = 1.80 × 10<sup>6</sup> N/C in the +x direction'
  },
  traps: [
    ['Field lines are the paths charges follow.', 'Lines show the direction of the <b>force</b> (acceleration), not the trajectory. A moving charge can cut across them.'],
    ['Gauss\'s law only works for symmetric shapes.', 'It holds for <b>every</b> closed surface. Symmetry is only needed to pull E out of the integral and solve for it.'],
    ['Zero net flux means E = 0 on the surface.', 'Zero flux means zero <b>enclosed charge</b>. Field from outside charges can enter and leave the surface.']
  ],
  aid: 'Gauss\'s law is a census: count the charge inside, and the flux tells you the total. Charges outside the surface don\'t live there, so they don\'t vote.',
  terms: [['Electric flux', 'Φ<sub>E</sub> = ∫E·dA, the "amount of field" crossing a surface'], ['Dipole moment', 'p = qd, pointing from − to +'], ['Superposition', 'Total field = vector sum of the fields of each charge']],
  cards: [
    ['How does E from a point charge change if r triples?', 'It drops by 9 (inverse square).'],
    ['E inside a conductor in electrostatic equilibrium?', 'Zero, whatever its net charge. Excess charge sits on the surface.'],
    ['Flux through a closed surface with no charge inside?', 'Zero, even if field lines pass through it.'],
    ['Field of an infinite sheet with density σ?', 'σ/(2ε<sub>0</sub>), uniform: it does not depend on distance.']
  ],
  questions: [
    { q: 'A point charge makes E = 400 N/C at 2.0 m. What is E at 4.0 m?', o: ['200 N/C', '100 N/C', '50 N/C', '800 N/C'], a: 1, why: 'E ∝ 1/r². Doubling r divides E by 4: 400/4 = 100 N/C.' },
    { q: 'A closed surface encloses +3q and −5q; a +7q charge sits outside. Net flux?', o: ['5q/ε<sub>0</sub>', '−2q/ε<sub>0</sub>', '+2q/ε<sub>0</sub>', '0'], a: 1, why: 'Only enclosed charge counts: (+3q − 5q)/ε<sub>0</sub> = −2q/ε<sub>0</sub>. The outside charge adds zero net flux.' },
    { q: 'An infinite sheet has σ = 8.85 × 10<sup>−9</sup> C/m². What is E near it?', o: ['250 N/C', '1000 N/C', '500 N/C', 'It depends on distance'], a: 2, why: 'E = σ/(2ε<sub>0</sub>) = 8.85 × 10<sup>−9</sup>/(2 × 8.85 × 10<sup>−12</sup>) = 500 N/C, the same at every distance.' }
  ],
  claims: [
    { t: 'Electric field lines are the paths that charges follow.', truth: false, why: 'They give the direction of force, not the path. A charge with sideways velocity curves across them.' },
    { t: 'Gauss\'s law holds for any closed surface, symmetric or not.', truth: true, why: 'Always true. Symmetry just makes it useful for finding E.' },
    { t: 'Inside a charged conductor in equilibrium, E = 0.', truth: true, why: 'If E were not zero, free charges would move; equilibrium means they stopped.' }
  ]
},
// ---------------------------------------------------------------- 2
{ id: 'potential', title: 'Electric potential & potential energy', district: 'Volta Springs', ev: 10, sim: 'charges.html',
  summary: [
    'The electric force is conservative, so it has a potential energy U. Work done by the field: W = −ΔU.',
    'Potential <b>V = U/q<sub>0</sub></b> is potential energy per unit charge (volts = J/C). It is a <b>scalar</b>, so potentials of several charges just add, with sign.',
    'E points toward <b>decreasing</b> V. E = −∇V, so in one dimension E<sub>x</sub> = −dV/dx.',
    'Equipotential surfaces are perpendicular to field lines. Moving along one takes no work. A conductor in equilibrium is a single equipotential.',
    'Energy conservation: K<sub>a</sub> + qV<sub>a</sub> = K<sub>b</sub> + qV<sub>b</sub>. Positive charges speed up moving to lower V; electrons speed up moving to higher V.'
  ],
  formulas: [
    ['U = kq<sub>1</sub>q<sub>2</sub>/r', 'Two point charges (U = 0 at r = ∞)'],
    ['V = kq/r', 'Point charge (sign of q included)'],
    ['V = Σ kq<sub>i</sub>/r<sub>i</sub>', 'Many charges: scalar sum'],
    ['V<sub>b</sub> − V<sub>a</sub> = −∫<sub>a</sub><sup>b</sup> <b>E</b>·d<b>l</b>', 'Potential difference from E'],
    ['ΔV = −Ed', 'Uniform field, moving distance d along E'],
    ['E<sub>x</sub> = −∂V/∂x', 'Field from potential'],
    ['ΔK = −qΔV', 'Work–energy for a charge'],
    ['1 <span class="u">eV</span> = 1.602 × 10<sup>−19</sup> <span class="u">J</span>', 'Energy gained by e through 1 V']
  ],
  example: {
    prompt: 'A proton starts at rest and moves through a potential drop of 500 V. Find its final speed.',
    steps: [
      ['ΔK = −qΔV = −(+e)(−500 V) = 500 eV', 'the potential energy the proton loses becomes kinetic energy'],
      ['K = 500 × 1.602 × 10<sup>−19</sup> J = 8.01 × 10<sup>−17</sup> J', 'convert eV to joules'],
      ['v = √(2K/m) = √(2 × 8.01 × 10<sup>−17</sup> / 1.673 × 10<sup>−27</sup>)', 'K = ½mv², starting from rest']
    ],
    answer: 'v ≈ 3.09 × 10<sup>5</sup> m/s'
  },
  traps: [
    ['If V = 0 at a point, then E = 0 there.', 'At the midpoint of a dipole V = 0 but E is large. E depends on how V <b>changes</b>, not on its value.'],
    ['If E = 0, then V = 0.', 'Inside a charged conductor E = 0, but V is a nonzero constant.'],
    ['Charges always move toward lower potential.', 'Only positive charges do. Electrons accelerate toward <b>higher</b> potential.']
  ],
  aid: 'V is altitude and E is the downhill slope. Positive charges roll downhill, electrons roll uphill, and contour lines (equipotentials) always cross the slope at right angles.',
  terms: [['Equipotential', 'Surface of constant V; E is perpendicular to it'], ['Electron volt', 'Energy unit: 1.602 × 10<sup>−19</sup> J'], ['Potential gradient', '∇V; E = −∇V']],
  cards: [
    ['Is potential a vector or a scalar?', 'Scalar. Add potentials with their signs; no components needed.'],
    ['Which way does E point relative to V?', 'Toward decreasing V, perpendicular to equipotentials.'],
    ['Work to move a charge along an equipotential?', 'Zero.'],
    ['V = 5x² (volts). E<sub>x</sub> at x = 2 m?', 'E<sub>x</sub> = −dV/dx = −10x = −20 V/m.']
  ],
  questions: [
    { q: 'V at 0.30 m from a +2.0 nC point charge?', o: ['20 V', '60 V', '200 V', '6.0 V'], a: 1, why: 'V = kq/r = (8.99 × 10<sup>9</sup>)(2.0 × 10<sup>−9</sup>)/0.30 ≈ 60 V.' },
    { q: 'An electron is released from rest in a uniform field. It moves toward:', o: ['lower potential', 'higher potential', 'the direction of E', 'nowhere: it stays put'], a: 1, why: 'A negative charge feels force opposite to E, which is toward higher V.' },
    { q: 'V(x) = 5x² − 3x volts. What is E<sub>x</sub> at x = 1 m?', o: ['+7 V/m', '−7 V/m', '+2 V/m', '−2 V/m'], a: 1, why: 'E<sub>x</sub> = −dV/dx = −(10x − 3) = −7 V/m at x = 1.' }
  ],
  claims: [
    { t: 'If V = 0 at a point, the electric field there must be zero.', truth: false, why: 'Midway between +q and −q, V = 0 but E ≠ 0.' },
    { t: 'A positive charge released from rest moves toward lower potential.', truth: true, why: 'It loses potential energy qV and gains kinetic energy.' },
    { t: 'Equipotential surfaces are always perpendicular to field lines.', truth: true, why: 'Moving along an equipotential does no work, so E can have no component along it.' }
  ]
},
// ---------------------------------------------------------------- 3
{ id: 'capacitance', title: 'Capacitance & dielectrics', district: 'Capacitor Cove', ev: 8,
  summary: [
    'A capacitor is two conductors with equal and opposite charge. Capacitance <b>C = Q/V</b> depends only on <b>geometry and material</b>, not on Q or V.',
    'Series capacitors carry the <b>same charge</b>; parallel capacitors share the <b>same voltage</b>. (The combination rules are the reverse of resistors.)',
    'The energy is stored in the electric field between the plates, with energy density u = ½ε<sub>0</sub>E².',
    'A dielectric multiplies C by K because polarization partly cancels the field inside.',
    'With the battery <b>connected</b>, V stays fixed: Q, U and C all rise by K. With the capacitor <b>isolated</b>, Q stays fixed: V, E and U all fall by K.'
  ],
  formulas: [
    ['C = Q/V<sub>ab</sub>', 'Definition (farad = C/V)'],
    ['C = ε<sub>0</sub>A/d', 'Parallel plates'],
    ['C = 4πε<sub>0</sub>ab/(b − a)', 'Spherical capacitor'],
    ['C/L = 2πε<sub>0</sub>/ln(b/a)', 'Cylindrical capacitor, per length'],
    ['1/C<sub>eq</sub> = Σ 1/C<sub>i</sub>', 'Series (same Q)'],
    ['C<sub>eq</sub> = Σ C<sub>i</sub>', 'Parallel (same V)'],
    ['U = Q²/2C = ½CV² = ½QV', 'Stored energy'],
    ['u = ½ε<sub>0</sub>E²', 'Energy density in vacuum'],
    ['C = KC<sub>0</sub>, ε = Kε<sub>0</sub>', 'With a dielectric']
  ],
  example: {
    prompt: '2.0 μF and 6.0 μF capacitors are in series across 12 V. Find the charge, each voltage and the total energy.',
    steps: [
      ['C<sub>eq</sub> = (2.0 × 6.0)/(2.0 + 6.0) = 1.5 μF', 'two in series: product over sum'],
      ['Q = C<sub>eq</sub>V = (1.5 μF)(12 V) = 18 μC', 'series means the <b>same</b> Q on each capacitor'],
      ['V<sub>1</sub> = 18/2.0 = 9.0 V,  V<sub>2</sub> = 18/6.0 = 3.0 V', 'check: 9.0 + 3.0 = 12 V'],
      ['U = ½C<sub>eq</sub>V² = ½(1.5 × 10<sup>−6</sup>)(12)²', 'total energy stored in the pair']
    ],
    answer: 'Q = 18 μC, V = 9.0 V and 3.0 V, U = 1.08 × 10<sup>−4</sup> J. The smaller capacitor gets the larger voltage.'
  },
  traps: [
    ['More charge on the plates means more capacitance.', 'C is set by A, d and K. Adding charge raises V in proportion, so Q/V stays the same.'],
    ['In series the bigger capacitor takes the bigger voltage.', 'Same Q, so V = Q/C: the <b>smaller</b> C has the larger voltage.'],
    ['A dielectric always increases stored energy.', 'Only when the battery stays connected. Isolated, U = Q²/2C <b>drops</b> by K.']
  ],
  aid: 'Capacitors combine "backwards" from resistors: series uses reciprocals, parallel just adds. Battery connected means V is locked; disconnected means Q is locked. Ask "what is locked?" first.',
  terms: [['Farad', '1 F = 1 C/V'], ['Dielectric constant K', 'Factor by which a material raises C'], ['Dielectric breakdown', 'Field strong enough to make an insulator conduct']],
  cards: [
    ['What is the same for capacitors in series? In parallel?', 'Series: charge Q. Parallel: voltage V.'],
    ['Parallel-plate capacitor: halve d. What happens to C?', 'C = ε<sub>0</sub>A/d doubles.'],
    ['Isolated capacitor, insert dielectric K: what happens to V?', 'Q is fixed and C rises by K, so V falls by K.'],
    ['Where is a capacitor\'s energy stored?', 'In the electric field between the plates: u = ½ε<sub>0</sub>E².']
  ],
  questions: [
    { q: 'A charged, isolated parallel-plate capacitor has its plate gap doubled. Its stored energy:', o: ['halves', 'doubles', 'stays the same', 'quadruples'], a: 1, why: 'Q is fixed and C halves, so U = Q²/2C doubles. The extra energy comes from the work done pulling the plates apart.' },
    { q: 'Three 6.0 μF capacitors in series have C<sub>eq</sub> =', o: ['18 μF', '6.0 μF', '2.0 μF', '0.50 μF'], a: 2, why: '1/C = 3/6 μF, so C<sub>eq</sub> = 2.0 μF.' },
    { q: 'A capacitor stays connected to a battery while a dielectric (K = 3) slides in. Its charge:', o: ['triples', 'drops to a third', 'is unchanged', 'goes to zero'], a: 0, why: 'V is fixed by the battery and C triples, so Q = CV triples.' }
  ],
  claims: [
    { t: 'A capacitor\'s capacitance increases when you put more charge on it.', truth: false, why: 'C depends only on geometry and the dielectric.' },
    { t: 'For two capacitors in series, the smaller one has the larger voltage.', truth: true, why: 'Same Q, and V = Q/C.' },
    { t: 'Sliding a dielectric into an isolated, charged capacitor increases its stored energy.', truth: false, why: 'U = Q²/2C, and C rises, so U falls. The field pulls the slab in and does the work.' }
  ]
},
// ---------------------------------------------------------------- 4
{ id: 'current', title: 'Current, resistance, EMF & power', district: 'Ohm\'s Landing', ev: 8,
  summary: [
    'Current is the rate charge passes a cross-section, I = dQ/dt. Charge flows; current does not flow, it measures how fast charge flows. Its direction is the motion of positive charge, opposite to electron drift.',
    'Electrons drift slowly (about 10<sup>−4</sup> m/s). Closing a switch sends a field change down the wire at a large fraction of light speed, so electrons all along the circuit start drifting after a delay set by the wire length (a few nanoseconds for a desk-sized circuit). Nothing is instant: the field takes time to travel, and a bulb filament takes milliseconds to heat up and glow.',
    'Resistance R = ρL/A depends on the material (resistivity ρ) and the shape. For metals ρ rises with temperature.',
    'Ohm\'s law V = IR holds for ohmic materials (straight-line I–V graph). Diodes and bulbs are non-ohmic.',
    'An ideal battery maintains a potential difference equal to its EMF ε, the energy it supplies per unit charge.',
    'Power: P = VI for any element. Resistors turn electrical energy into heat at a rate I²R = V²/R.'
  ],
  formulas: [
    ['I = dQ/dt = n|q|v<sub>d</sub>A', 'Current and drift velocity'],
    ['<b>J</b> = nq<b>v</b><sub>d</sub>, |<b>J</b>| = |I|/A', 'Current density'],
    ['R = ρL/A', 'Resistance of a uniform wire'],
    ['ρ(T) = ρ<sub>0</sub>[1 + α(T − T<sub>0</sub>)]', 'Temperature dependence'],
    ['V = IR', 'Ohm\'s law'],
    ['ΔV = ε', 'Potential rise across an ideal battery from − to +'],
    ['P = VI = I²R = V²/R', 'Power'],
    ['P<sub>source</sub> = εI', 'Power supplied by an ideal battery']
  ],
  example: {
    prompt: 'An ideal 12 V battery is connected to a 2.0 Ω resistor and a 4.0 Ω resistor in series. Find the current, the voltage drop across each resistor, and the power each resistor dissipates.',
    steps: [
      ['R<sub>eq</sub> = 2.0 + 4.0 = 6.0 Ω,  I = ε/R<sub>eq</sub> = 12/6.0 = 2.0 A', 'series resistances add and both resistors carry the same current'],
      ['V₁ = (2.0)(2.0) = 4.0 V,  V₂ = (2.0)(4.0) = 8.0 V', 'use V = IR for each resistor. The drops add to 12 V.'],
      ['P₁ = (2.0)²(2.0) = 8.0 W,  P₂ = (2.0)²(4.0) = 16 W', 'with the same current, the larger resistor dissipates more power'],
      ['P<sub>source</sub> = εI = 24 W = 8.0 W + 16 W', 'the battery supplies exactly as much power as the resistors dissipate']
    ],
    answer: 'I = 2.0 A. The 2.0 Ω resistor drops 4.0 V and dissipates 8.0 W. The 4.0 Ω resistor drops 8.0 V and dissipates 16 W.'
  },
  traps: [
    ['Resistors use up current.', 'Charge is conserved: the same current enters and leaves. Resistors use up <b>energy</b> (potential drops).'],
    ['Current flows, and a light turns on instantly.', 'Charge flows; current is the <b>rate</b> it crosses a point. And nothing is instant: the field change needs time to cross the circuit (nanoseconds for a small one) and the filament takes milliseconds to glow.'],
    ['A battery supplies a fixed current.', 'It supplies a (nearly) fixed EMF. The current depends on the circuit connected to it.'],
    ['The higher-resistance bulb is always brighter.', 'In series (same I) P = I²R, so yes. In parallel (same V) P = V²/R, so the <b>lower</b> R is brighter.']
  ],
  aid: 'Water analogy: voltage is pressure, current is the rate water passes a point, resistance is a narrow pipe. The pump (battery) sets the pressure, not the current.',
  terms: [['Resistivity ρ', 'Material property, Ω·m'], ['EMF ε', 'Energy per charge supplied by a source (not a force)'], ['Ohmic', 'Obeys V = IR with constant R']],
  cards: [
    ['A wire is stretched to twice its length (same volume). New R?', '4R: L doubles and A halves.'],
    ['Why does a light turn on so quickly if drift speed is tiny?', 'It is not instant. The field change travels down the wire at a large fraction of c, so electrons everywhere start drifting after a short delay (nanoseconds in a small circuit, longer for a long wire), then the filament takes milliseconds to heat up and glow.'],
    ['How much energy does an ideal 9.0 V battery supply as 2.0 C of charge passes through it?', 'ΔE = εQ = (9.0 V)(2.0 C) = 18 J.'],
    ['Resistance of a 60 W, 120 V bulb?', 'R = V²/P = 240 Ω.']
  ],
  questions: [
    { q: 'A wire is stretched to twice its length at the same volume. Its resistance becomes:', o: ['2R', 'R/2', '4R', 'R'], a: 2, why: 'R = ρL/A; L doubles and A halves, so R ×4.' },
    { q: 'Resistance of a 60 W bulb rated for 120 V?', o: ['2.0 Ω', '0.50 Ω', '7200 Ω', '240 Ω'], a: 3, why: 'R = V²/P = 120²/60 = 240 Ω.' },
    { q: 'A resistor draws 0.60 A and dissipates 0.90 W. What is the voltage across it?', o: ['0.54 V', '1.5 V', '0.67 V', '2.5 V'], a: 1, why: 'P = IV, so V = P/I = 0.90 W / 0.60 A = 1.5 V.' }
  ],
  claims: [
    { t: 'A resistor uses up current, so less current leaves it than enters.', truth: false, why: 'Current is conserved; the potential (energy per charge) drops instead.' },
    { t: 'Electrons drift through a typical wire at roughly a tenth of a millimetre per second.', truth: true, why: 'Drift speeds are around 10<sup>−4</sup> m/s.' },
    { t: 'At fixed voltage, doubling a resistor’s resistance halves the power it dissipates.', truth: true, why: 'P = V²/R, so twice the resistance gives half the power at the same voltage.' }
  ]
},
// ---------------------------------------------------------------- 5
{ id: 'dc', title: 'DC circuits: household & RC', district: 'Kirchhoff Junction', ev: 10,
  summary: [
    'Series resistors share the same current; parallel resistors share the same voltage. Adding a parallel branch always <b>lowers</b> R<sub>eq</sub>.',
    '<b>Junction rule</b> (charge conservation): current in = current out. <b>Loop rule</b> (energy conservation): the sum of potential changes around any loop is zero.',
    'Loop signs: crossing a resistor in the direction of I gives −IR; crossing a battery from − to + gives +ε.',
    'An ammeter goes in series and should have tiny R; a voltmeter goes in parallel and should have huge R.',
    'RC circuits: an uncharged capacitor first acts like a wire, and at steady state like an open switch. Everything changes exponentially with time constant τ = RC.',
    'Household wiring is in parallel (120 V rms in the US) so each device gets full voltage. Breakers and fuses protect the <b>wiring</b> from overheating; ground wires and GFCIs protect <b>people</b>.'
  ],
  formulas: [
    ['R<sub>eq</sub> = R<sub>1</sub> + R<sub>2</sub> + …', 'Series'],
    ['1/R<sub>eq</sub> = 1/R<sub>1</sub> + 1/R<sub>2</sub> + …', 'Parallel'],
    ['ΣI<sub>in</sub> = ΣI<sub>out</sub>', 'Junction rule'],
    ['ΣΔV = 0 <span class="u">around a loop</span>', 'Loop rule'],
    ['τ = RC', 'Time constant'],
    ['q = Cε(1 − e<sup>−t/RC</sup>)', 'Charging'],
    ['i = (ε/R)e<sup>−t/RC</sup>', 'Charging current'],
    ['q = Q<sub>0</sub>e<sup>−t/RC</sup>', 'Discharging'],
    ['i = −(Q<sub>0</sub>/RC)e<sup>−t/RC</sup>', 'Discharging current']
  ],
  example: {
    prompt: 'R = 10 kΩ and C = 100 μF charge from a 9.0 V battery. Find the capacitor voltage and the current at t = 2.0 s.',
    steps: [
      ['τ = RC = (1.0 × 10<sup>4</sup>)(1.0 × 10<sup>−4</sup>) = 1.0 s', 'so t = 2.0 s is 2τ'],
      ['V<sub>C</sub> = ε(1 − e<sup>−2</sup>) = 9.0(0.865) = 7.8 V', 'charging curve'],
      ['i = (ε/R)e<sup>−2</sup> = (0.90 mA)(0.135) = 0.12 mA', 'the current dies away as the capacitor fills'],
      ['V<sub>R</sub> = iR = 1.2 V,  7.8 + 1.2 = 9.0 V', 'check: the loop rule holds']
    ],
    answer: 'V<sub>C</sub> ≈ 7.8 V and i ≈ 0.12 mA'
  },
  traps: [
    ['Adding a resistor in parallel raises the total resistance.', 'It adds another path, so R<sub>eq</sub> <b>drops</b>, and the battery current goes up.'],
    ['After one time constant the capacitor is fully charged.', 'At t = τ it is only 63% charged. It takes about 5τ to reach 99%.'],
    ['A circuit breaker protects you from shock.', 'Breakers trip at around 15–20 A to stop wires overheating. A few milliamps through your body is dangerous; that is what GFCIs catch.']
  ],
  aid: 'Capacitor rule of thumb: at t = 0 it is a Wire, at t = ∞ it is a Wall. The 63–86–95 ladder gives the charge after 1τ, 2τ and 3τ.',
  terms: [['Time constant τ', 'RC; time to reach 63% of final charge'], ['Junction', 'Point where 3+ wires meet'], ['GFCI', 'Trips when hot and neutral currents differ (leak to ground)']],
  cards: [
    ['Uncharged capacitor right after the switch closes acts like…', 'A wire (zero voltage across it). Current is ε/R.'],
    ['Fraction of final charge at t = τ?', '1 − 1/e ≈ 63%.'],
    ['Why are houses wired in parallel?', 'Every device gets the full 120 V and can be switched independently.'],
    ['1500 W heater + 1000 W microwave on one 15 A, 120 V circuit?', 'I = 2500/120 ≈ 21 A, so the breaker trips.']
  ],
  questions: [
    { q: 'Two 6.0 Ω resistors in parallel, in series with a 3.0 Ω resistor. R<sub>eq</sub> =', o: ['15 Ω', '6.0 Ω', '4.5 Ω', '9.0 Ω'], a: 1, why: '6 ∥ 6 = 3.0 Ω; plus 3.0 Ω = 6.0 Ω.' },
    { q: 'R = 2.0 MΩ and C = 5.0 μF. Time constant?', o: ['0.40 s', '2.5 s', '10 s', '10 ms'], a: 2, why: 'τ = RC = (2.0 × 10<sup>6</sup>)(5.0 × 10<sup>−6</sup>) = 10 s.' },
    { q: 'Just after the switch closes on a series R–C–battery (C uncharged), the current is:', o: ['zero', 'ε/R', 'ε/2R', 'growing from zero'], a: 1, why: 'An uncharged capacitor has no voltage, so all of ε is across R: i = ε/R, then it decays.' },
    { q: 'Household outlets in one room are wired:', o: ['in series', 'in parallel', 'in series with the breaker only', 'with no ground'], a: 1, why: 'Parallel, so each outlet gets full voltage.' }
  ],
  claims: [
    { t: 'Adding another resistor in parallel lowers the total resistance.', truth: true, why: 'More paths, less total resistance.' },
    { t: 'A charging capacitor is fully charged after one time constant.', truth: false, why: 'Only about 63%.' },
    { t: 'A circuit breaker\'s main job is to protect people from electric shock.', truth: false, why: 'It protects wiring from overheating; GFCIs and grounding protect people.' }
  ]
},
// ---------------------------------------------------------------- 6
{ id: 'bforce', title: 'Magnetic fields & magnetic forces', district: 'Lorentz Ridge', ev: 10,
  summary: [
    'A magnetic field exerts force only on <b>moving</b> charges: <b>F</b> = q<b>v</b> × <b>B</b>. Force ⊥ v and ⊥ B; flip the direction for negative charges.',
    'Because F ⊥ v, the magnetic force does <b>no work</b>: it changes direction, never speed or kinetic energy.',
    'A charge moving ⊥ to a uniform B moves in a circle. The period does not depend on speed (the basis of the cyclotron).',
    'A current-carrying wire feels F = I<b>L</b> × <b>B</b>. A current loop feels a torque that turns its magnetic moment μ toward B (the basis of motors).',
    'Magnetic field lines form closed loops. There are no magnetic monopoles, so the net magnetic flux through any closed surface is zero.',
    'Crossed E and B fields pass only particles with v = E/B (velocity selector). The Hall effect reveals the sign and density of charge carriers.'
  ],
  formulas: [
    ['<b>F</b> = q<b>v</b> × <b>B</b>', 'Magnetic force on a charge'],
    ['F = |q|vB sin φ', 'Magnitude'],
    ['r = mv/(|q|B)', 'Radius of circular motion'],
    ['ω = |q|B/m', 'Cyclotron angular frequency'],
    ['<b>F</b> = I<b>L</b> × <b>B</b>', 'Force on a straight wire'],
    ['μ = NIA, <b>τ</b> = <b>μ</b> × <b>B</b>', 'Torque on a current loop'],
    ['U = −<b>μ</b>·<b>B</b>', 'Potential energy of a loop'],
    ['Φ<sub>B</sub> = ∫<b>B</b>·d<b>A</b>', 'Magnetic flux (weber)'],
    ['∮<b>B</b>·d<b>A</b> = 0', 'Gauss\'s law for magnetism'],
    ['v = E/B', 'Velocity selector']
  ],
  example: {
    prompt: 'An electron moves at 2.0 × 10<sup>6</sup> m/s perpendicular to B = 0.010 T. Find the orbit radius and frequency.',
    steps: [
      ['r = mv/(eB) = (9.11 × 10<sup>−31</sup>)(2.0 × 10<sup>6</sup>)/[(1.60 × 10<sup>−19</sup>)(0.010)] = 1.14 × 10<sup>−3</sup> m', 'the magnetic force supplies the centripetal force'],
      ['f = eB/(2πm) = (1.60 × 10<sup>−21</sup>)/(2π × 9.11 × 10<sup>−31</sup>)', 'cyclotron frequency: no v or r in it'],
      ['v × 2 → r × 2, f unchanged', 'a faster electron makes a bigger circle in the same time']
    ],
    answer: 'r ≈ 1.1 mm, f ≈ 2.8 × 10<sup>8</sup> Hz'
  },
  traps: [
    ['A magnetic field can speed up a charge.', 'F ⊥ v always, so it does zero work. Only E fields change speed.'],
    ['Field lines start at N and end at S.', 'They are closed loops: outside a magnet N → S, inside S → N.'],
    ['A charge at rest in B feels a magnetic force.', 'v = 0 gives F = 0. (A <b>changing</b> B can push it, but that is induction: an induced E field.)']
  ],
  aid: 'Right hand: fingers along v, curl them toward B, and your thumb gives F for a positive charge. For an electron, flip it. "Magnetism steers, it doesn\'t push."',
  terms: [['Tesla', '1 T = 1 N/(A·m)'], ['Magnetic moment μ', 'NIA, normal to the loop by the right-hand rule'], ['Hall effect', 'Sideways voltage in a current-carrying conductor in B']],
  cards: [
    ['Work done by a magnetic force?', 'Zero: F ⊥ v.'],
    ['Charged particle speed doubles in uniform B. Radius? Period?', 'Radius doubles; period unchanged.'],
    ['Direction of F on a proton moving +x in B along +y?', 'x̂ × ŷ = ẑ, so +z.'],
    ['Torque on a loop is maximum when…', 'μ ⊥ B (plane of loop parallel to B).']
  ],
  questions: [
    { q: 'A proton moves in +x through a field B along +y. The force is along:', o: ['+z', '−z', '+y', '−x'], a: 0, why: 'F = qv × B, and x̂ × ŷ = ẑ. Positive charge, so +z.' },
    { q: 'A charged particle circles in a uniform B. If its speed doubles, its period:', o: ['doubles', 'halves', 'stays the same', 'quadruples'], a: 2, why: 'T = 2πm/(|q|B) has no v in it. r doubles, but so does the distance per orbit.' },
    { q: 'A 0.50 m wire carries 4.0 A perpendicular to a 0.20 T field. Force?', o: ['0.40 N', '0.10 N', '1.6 N', '10 N'], a: 0, why: 'F = ILB = (4.0)(0.50)(0.20) = 0.40 N.' }
  ],
  claims: [
    { t: 'A static magnetic field can change a charged particle\'s speed.', truth: false, why: 'The force is perpendicular to v and does no work.' },
    { t: 'A charge at rest in a steady magnetic field feels no magnetic force.', truth: true, why: 'F = qv × B, and v = 0.' },
    { t: 'Magnetic field lines begin at north poles and end at south poles.', truth: false, why: 'They are closed loops with no beginning or end.' }
  ]
},
// ---------------------------------------------------------------- 7
{ id: 'bsource', title: 'Sources of magnetic field', district: 'Ampère Valley', ev: 9,
  summary: [
    'Moving charges and currents create magnetic fields. The Biot–Savart law builds B from small current elements, adding them as vectors.',
    'A long straight wire makes circular field lines with B ∝ 1/r (right-hand rule: thumb along I, fingers curl along B).',
    'Parallel currents in the same direction <b>attract</b>; opposite currents repel. (This is the reverse of how charges behave.)',
    'Ampère\'s law: the line integral of B around a closed loop equals μ<sub>0</sub> times the enclosed current. Use it when symmetry makes B constant along the loop.',
    'An ideal solenoid has a uniform field B = μ<sub>0</sub>nI inside, independent of radius, and about zero outside. A toroid confines its field inside.',
    'Materials: paramagnets are weakly pulled into fields, diamagnets weakly pushed out, and ferromagnets strongly magnetized (and can stay magnetized).'
  ],
  formulas: [
    ['d<b>B</b> = (μ<sub>0</sub>/4π) I d<b>l</b> × r̂ / r²', 'Biot–Savart law'],
    ['B = μ<sub>0</sub>I/(2πr)', 'Long straight wire'],
    ['B = μ<sub>0</sub>NI/(2R)', 'Center of N circular loops'],
    ['B<sub>x</sub> = μ<sub>0</sub>IR²/[2(x² + R²)<sup>3/2</sup>]', 'On the axis of a loop'],
    ['F/L = μ<sub>0</sub>II\'/(2πr)', 'Force between parallel wires'],
    ['∮<b>B</b>·d<b>l</b> = μ<sub>0</sub>I<sub>encl</sub>', 'Ampère\'s law'],
    ['B = μ<sub>0</sub>nI', 'Long solenoid (n = turns per length)'],
    ['B = μ<sub>0</sub>NI/(2πr)', 'Toroid'],
    ['B = μ<sub>0</sub>Ir/(2πR²)', 'Inside a uniform wire (r < R)']
  ],
  example: {
    prompt: 'Two long parallel wires 5.0 cm apart carry 10 A and 20 A in the same direction. Find the force per metre.',
    steps: [
      ['B = μ<sub>0</sub>I<sub>1</sub>/(2πr) = (2 × 10<sup>−7</sup>)(10)/0.050 = 4.0 × 10<sup>−5</sup> T', 'field of wire 1 at wire 2'],
      ['F/L = I<sub>2</sub>B = (20)(4.0 × 10<sup>−5</sup>)', 'force per metre on wire 2'],
      ['F<sub>on 1</sub> = −F<sub>on 2</sub>', 'Newton’s third law: wire 1 is pulled toward wire 2 just as hard'],
      ['same-direction currents → attract', 'opposite currents would repel']
    ],
    answer: 'F/L = 8.0 × 10<sup>−4</sup> N/m, attractive'
  },
  traps: [
    ['Parallel currents in the same direction repel.', 'They <b>attract</b>. "Like currents attract" is the opposite of charges.'],
    ['B near a long wire falls off as 1/r².', 'A long wire gives 1/r. Only a short current <b>element</b> (Biot–Savart) goes as 1/r².'],
    ['A wider solenoid has a weaker field inside.', 'For a long ideal solenoid B = μ<sub>0</sub>nI, with no radius in it at all.']
  ],
  aid: 'Grab the wire: thumb along the current, fingers curl the way B circles. For a coil, curl your fingers with the current and your thumb points to the north end.',
  terms: [['μ<sub>0</sub>', 'Permeability of free space, 4π × 10<sup>−7</sup> T·m/A'], ['Amperian loop', 'Imaginary closed path used with Ampère\'s law'], ['Ferromagnetism', 'Strong, aligned magnetic domains (iron, nickel, cobalt)']],
  cards: [
    ['B at 2.0 cm from a wire carrying 10 A?', 'μ<sub>0</sub>I/(2πr) = 1.0 × 10<sup>−4</sup> T.'],
    ['Double n and halve I in a solenoid. B?', 'Unchanged: B = μ<sub>0</sub>nI.'],
    ['Parallel wires, opposite currents?', 'Repel.'],
    ['B outside an ideal toroid?', 'Zero: no net current is enclosed by a loop outside it.']
  ],
  questions: [
    { q: 'B at 2.0 cm from a long wire carrying 10 A:', o: ['1.0 × 10<sup>−4</sup> T', '1.0 × 10<sup>−6</sup> T', '3.1 × 10<sup>−4</sup> T', '5.0 × 10<sup>−5</sup> T'], a: 0, why: 'B = μ<sub>0</sub>I/(2πr) = (2 × 10<sup>−7</sup>)(10)/0.020 = 1.0 × 10<sup>−4</sup> T.' },
    { q: 'A solenoid\'s turns per metre double while its current halves. B inside:', o: ['doubles', 'halves', 'quadruples', 'is unchanged'], a: 3, why: 'B = μ<sub>0</sub>nI: (2n)(I/2) = nI.' },
    { q: 'Two parallel wires carry currents in opposite directions. They:', o: ['attract', 'repel', 'feel no force', 'twist'], a: 1, why: 'Opposite currents repel; same-direction currents attract.' }
  ],
  claims: [
    { t: 'Parallel wires with currents in the same direction attract each other.', truth: true, why: 'Each sits in the other\'s field; I L × B points toward the other wire.' },
    { t: 'Inside an ideal long solenoid, B gets weaker as you move away from the axis.', truth: false, why: 'The interior field is uniform: B = μ<sub>0</sub>nI everywhere inside.' },
    { t: 'The field of a long straight wire falls off as 1/r².', truth: false, why: 'It falls off as 1/r.' }
  ]
},
// ---------------------------------------------------------------- 8
{ id: 'induction', title: 'Electromagnetic induction', district: 'Faraday Falls', ev: 10, sim: 'faraday.html',
  summary: [
    'A <b>changing</b> magnetic flux through a circuit induces an EMF (Faraday\'s law). Flux can change through B, the area, or the angle.',
    'Lenz\'s law gives the direction: the induced current makes a field that <b>opposes the change</b> in flux, not the flux itself.',
    'A conductor moving through B has motional EMF vBL, because the force qv × B pushes charges along it.',
    'A changing B creates an induced electric field with closed field lines. It is non-conservative, so there is no potential for it.',
    'A rotating coil (generator) makes a sinusoidal EMF. Eddy currents in solid conductors cause magnetic braking and heating.'
  ],
  formulas: [
    ['ε = −dΦ<sub>B</sub>/dt', 'Faraday\'s law'],
    ['ε = −N dΦ<sub>B</sub>/dt', 'N-turn coil'],
    ['Φ<sub>B</sub> = BA cos φ', 'Uniform B, flat area'],
    ['ε = vBL', 'Motional EMF (v, B, L mutually ⊥)'],
    ['ε = ∮(<b>v</b> × <b>B</b>)·d<b>l</b>', 'General motional EMF'],
    ['∮<b>E</b>·d<b>l</b> = −dΦ<sub>B</sub>/dt', 'Induced electric field'],
    ['ε = NBAω sin ωt', 'Rotating-coil generator']
  ],
  example: {
    prompt: 'A 50-turn square coil (0.20 m sides, R = 2.0 Ω) sits in a field pointing out of the page that rises from 0.10 T to 0.50 T in 0.20 s. Find the EMF, the current and its direction.',
    steps: [
      ['ΔΦ = AΔB = (0.040 m²)(0.40 T) = 0.016 Wb', 'flux change through one turn'],
      ['|ε| = NΔΦ/Δt = 50(0.016)/0.20 = 4.0 V', 'Faraday’s law for N turns'],
      ['I = ε/R = 4.0/2.0 = 2.0 A', 'Ohm’s law around the coil'],
      ['B<sub>ind</sub> opposes B', 'Lenz: the flux is rising, so the induced field pushes <b>against</b> it']
    ],
    answer: 'ε = 4.0 V, I = 2.0 A, circulating clockwise as drawn, so its field (into the page) opposes the increase'
  },
  traps: [
    ['A large flux means a large EMF.', 'Only the <b>rate of change</b> of flux matters. A steady 2 T field induces nothing.'],
    ['The induced field always points opposite to the magnet\'s field.', 'It opposes the <b>change</b>. If the flux is decreasing, the induced field points the <b>same</b> way to prop it up.'],
    ['Induction needs a moving magnet.', 'Any change works: a rotating loop, a shrinking area, or a changing current in a nearby coil.']
  ],
  aid: 'Lenz is lazy: nature resists change. A rising flux gets pushed back; a falling flux gets propped up.',
  terms: [['Weber', '1 Wb = 1 T·m²'], ['Lenz\'s law', 'Induced current opposes the change in flux'], ['Eddy currents', 'Induced current loops inside a solid conductor']],
  cards: [
    ['What does Faraday\'s law depend on?', 'The rate of change of magnetic flux: ε = −N dΦ<sub>B</sub>/dt.'],
    ['Flux through a loop is decreasing. Which way is the induced B?', 'The same direction as the original B, to oppose the decrease.'],
    ['Rod (0.50 m) moving 4.0 m/s ⊥ to 0.30 T. EMF?', 'vBL = 0.60 V.'],
    ['Three ways to change Φ<sub>B</sub>?', 'Change B, change area A, change angle φ.']
  ],
  questions: [
    { q: 'A 0.50 m rod moves at 4.0 m/s perpendicular to a 0.30 T field. EMF?', o: ['0.60 V', '6.0 V', '0.15 V', '2.4 V'], a: 0, why: 'ε = vBL = (4.0)(0.30)(0.50) = 0.60 V.' },
    { q: 'A magnet\'s N pole moves toward a loop. Seen from the magnet, the induced current is:', o: ['clockwise', 'counterclockwise', 'zero', 'impossible to tell'], a: 1, why: 'Flux pointing away from you grows, so the loop makes a field toward you: counterclockwise as you see it. The loop\'s near face becomes N and repels the magnet.' },
    { q: 'A loop sits still in a strong, constant, uniform magnetic field. The EMF is:', o: ['large', 'BA', 'zero', 'BA/t'], a: 2, why: 'No change in flux, no EMF.' }
  ],
  claims: [
    { t: 'A loop sitting in a very strong but steady magnetic field has a large induced EMF.', truth: false, why: 'Steady flux means zero EMF.' },
    { t: 'The induced current always makes a field opposite to the magnet\'s field.', truth: false, why: 'It opposes the change. For decreasing flux it points the same way.' },
    { t: 'Changing a loop\'s area in a constant field can induce an EMF.', truth: true, why: 'Φ<sub>B</sub> = BA cos φ changes when A changes.' }
  ]
},
// ---------------------------------------------------------------- 9
{ id: 'inductance', title: 'Inductance & RL circuits', district: 'Henry Harbor', ev: 8, sim: 'self-inductance.html',
  summary: [
    'Mutual inductance: a changing current in coil 1 induces an EMF in coil 2, ε<sub>2</sub> = −M di<sub>1</sub>/dt. M depends only on geometry, and M<sub>12</sub> = M<sub>21</sub>.',
    'Self-inductance: a coil opposes changes in its <b>own</b> current with a back-EMF −L di/dt. It does not oppose steady current.',
    'Current through an inductor cannot jump; it changes smoothly. At switch-on an inductor acts like an open circuit; at steady state, like a wire.',
    'An inductor stores energy ½LI² in its magnetic field, with density B²/(2μ<sub>0</sub>).',
    'RL circuits grow and decay exponentially with τ = L/R. An LC circuit oscillates at ω = 1/√(LC); adding R damps it.'
  ],
  formulas: [
    ['ε<sub>2</sub> = −M di<sub>1</sub>/dt', 'Mutual inductance'],
    ['M = N<sub>2</sub>Φ<sub>B2</sub>/i<sub>1</sub>', 'Definition of M'],
    ['ε = −L di/dt', 'Self-induced EMF'],
    ['L = NΦ<sub>B</sub>/i', 'Definition of L (henry)'],
    ['L = μ<sub>0</sub>N²A/ℓ', 'Long solenoid'],
    ['U = ½LI²', 'Energy stored'],
    ['u = B²/(2μ<sub>0</sub>)', 'Magnetic energy density'],
    ['i = (ε/R)(1 − e<sup>−t/τ</sup>), τ = L/R', 'RL current growth'],
    ['i = I<sub>0</sub>e<sup>−t/τ</sup>', 'RL decay'],
    ['ω = 1/√(LC)', 'LC oscillation']
  ],
  example: {
    prompt: 'A 20 V battery is switched onto L = 0.50 H in series with R = 10 Ω. Find τ, the initial di/dt, the current at t = τ and the final stored energy.',
    steps: [
      ['τ = L/R = 0.50/10 = 0.050 s', 'time constant of an RL circuit'],
      ['di/dt = ε/L = 20/0.50 = 40 A/s', 'at t = 0, i = 0, so all 20 V is across L'],
      ['i(τ) = (ε/R)(1 − e<sup>−1</sup>) = 2.0(0.632) = 1.26 A', 'the current heads for ε/R = 2.0 A'],
      ['U = ½LI² = ½(0.50)(2.0)² = 1.0 J', 'energy stored once the current is steady']
    ],
    answer: 'τ = 50 ms, di/dt = 40 A/s, i(τ) ≈ 1.3 A, U = 1.0 J'
  },
  traps: [
    ['An inductor opposes current.', 'It opposes <b>changes</b> in current. With steady DC, an ideal inductor is just a wire.'],
    ['Inductor current can jump when a switch flips.', 'i is continuous: a jump would need an infinite EMF. Opening a switch suddenly causes a spark for this reason.'],
    ['A big L always means a big EMF.', 'EMF = L di/dt. If the current is steady, even a huge L has zero EMF.']
  ],
  aid: 'An inductor is a flywheel for current: hard to start, hard to stop, and it coasts happily at a steady speed. Its partner, the capacitor, is a spring for charge.',
  terms: [['Henry', '1 H = 1 V·s/A'], ['Back-EMF', 'Self-induced EMF opposing a change in current'], ['Time constant L/R', 'Time to reach 63% of the final current']],
  cards: [
    ['Series RL just after switch-on: current? EMF across L?', 'Current 0; full ε across L.'],
    ['τ for L = 2.0 H, R = 4.0 Ω?', 'L/R = 0.50 s.'],
    ['Energy in 0.30 H carrying 2.0 A?', '½LI² = 0.60 J.'],
    ['LC circuit: where is the energy when q is max? When i is max?', 'All in C (electric); all in L (magnetic).']
  ],
  questions: [
    { q: 'An RL circuit has L = 2.0 H and R = 4.0 Ω. Time constant?', o: ['8.0 s', '2.0 s', '0.50 s', '0.25 s'], a: 2, why: 'τ = L/R = 0.50 s.' },
    { q: 'Energy stored in a 0.30 H inductor carrying 2.0 A?', o: ['0.60 J', '1.2 J', '0.30 J', '0.15 J'], a: 0, why: 'U = ½LI² = ½(0.30)(4.0) = 0.60 J.' },
    { q: 'Just after a battery is switched onto a series RL circuit, the current is:', o: ['ε/R', 'zero', 'infinite', 'ε/L'], a: 1, why: 'Inductor current cannot jump, so it starts at zero and rises with τ = L/R.' }
  ],
  claims: [
    { t: 'An inductor opposes current.', truth: false, why: 'It opposes changes in current. A steady current passes freely.' },
    { t: 'The current through an inductor cannot change instantaneously.', truth: true, why: 'That would need infinite di/dt and an infinite EMF.' },
    { t: 'An inductor stores its energy in its magnetic field.', truth: true, why: 'U = ½LI², with density B²/2μ<sub>0</sub>.' }
  ]
},
// ---------------------------------------------------------------- 10
{ id: 'ac', title: 'Alternating current circuits', district: 'Tesla Flats', ev: 9,
  summary: [
    'AC sources vary sinusoidally. Rms values give the same heating as DC: V<sub>rms</sub> = V/√2. US outlets are 120 V rms, which is a 170 V peak.',
    'Phasors are rotating arrows whose projections are the instantaneous values. Because quantities are out of phase, they add as <b>vectors</b>, not numbers.',
    'Resistor: V and I in phase. Inductor: V <b>leads</b> I by 90°, X<sub>L</sub> = ωL. Capacitor: I leads V by 90°, X<sub>C</sub> = 1/(ωC).',
    'Series LRC: impedance Z = √(R² + (X<sub>L</sub> − X<sub>C</sub>)²) and phase angle tan φ = (X<sub>L</sub> − X<sub>C</sub>)/R.',
    'Only resistors use average power. Ideal L and C store and return energy each cycle, so P<sub>av</sub> = V<sub>rms</sub>I<sub>rms</sub> cos φ.',
    'At resonance, ω<sub>0</sub> = 1/√(LC), X<sub>L</sub> = X<sub>C</sub>, Z = R (minimum), current is maximum and φ = 0. Transformers step voltage up or down by the turns ratio.'
  ],
  formulas: [
    ['V<sub>rms</sub> = V/√2, I<sub>rms</sub> = I/√2', 'Rms values'],
    ['X<sub>L</sub> = ωL', 'Inductive reactance'],
    ['X<sub>C</sub> = 1/(ωC)', 'Capacitive reactance'],
    ['Z = √(R² + (X<sub>L</sub> − X<sub>C</sub>)²)', 'Series LRC impedance'],
    ['V = IZ', 'Amplitude (or rms) relation'],
    ['tan φ = (X<sub>L</sub> − X<sub>C</sub>)/R', 'Phase angle of V relative to I'],
    ['P<sub>av</sub> = V<sub>rms</sub>I<sub>rms</sub> cos φ', 'Average power; cos φ = R/Z'],
    ['ω<sub>0</sub> = 1/√(LC)', 'Resonance'],
    ['V<sub>2</sub>/V<sub>1</sub> = N<sub>2</sub>/N<sub>1</sub>, V<sub>1</sub>I<sub>1</sub> = V<sub>2</sub>I<sub>2</sub>', 'Ideal transformer']
  ],
  example: {
    prompt: 'A series circuit has R = 40 Ω, L = 0.16 H and C = 40 μF, driven at ω = 500 rad/s with a 100 V amplitude. Find Z, I, φ and P<sub>av</sub>.',
    steps: [
      ['X<sub>L</sub> = ωL = 80 Ω,  X<sub>C</sub> = 1/(ωC) = 1/(500 × 40 × 10<sup>−6</sup>) = 50 Ω', 'reactances at ω = 500 rad/s'],
      ['Z = √(40² + 30²) = 50 Ω,  I = V/Z = 2.0 A', 'X<sub>L</sub> − X<sub>C</sub> = 30 Ω is the net reactance'],
      ['tan φ = 30/40 → φ = +36.9°', 'X<sub>L</sub> > X<sub>C</sub>: inductive, so voltage leads current'],
      ['P<sub>av</sub> = ½VI cos φ = ½(100)(2.0)(0.80) = 80 W', 'check: ½I²R = ½(4.0)(40) = 80 W'],
      ['V<sub>R</sub> = 80 V,  V<sub>L</sub> = 160 V,  V<sub>C</sub> = 100 V', 'they add to more than 100 V because they peak at different times']
    ],
    answer: 'Z = 50 Ω, I = 2.0 A, φ = 36.9° (V leads), P<sub>av</sub> = 80 W'
  },
  traps: [
    ['In series LRC the voltage amplitudes add: V = V<sub>R</sub> + V<sub>L</sub> + V<sub>C</sub>.', 'They peak at different times, so you add <b>phasors</b>: V = √(V<sub>R</sub>² + (V<sub>L</sub> − V<sub>C</sub>)²).'],
    ['A capacitor blocks AC.', 'It blocks DC. X<sub>C</sub> = 1/(ωC) gets <b>smaller</b> at high frequency, so it passes high-frequency AC.'],
    ['The average of an AC current tells you its heating.', 'The average of a sine is zero. Heating uses the rms value.']
  ],
  aid: '<b>ELI the ICE man</b>: in an inductor (L), EMF comes before current (E-L-I); in a capacitor (C), current comes before EMF (I-C-E).',
  terms: [['Reactance', 'AC "resistance" of L or C, in ohms; uses no average power'], ['Impedance Z', 'Total opposition of a circuit: V/I'], ['Power factor', 'cos φ = R/Z']],
  cards: [
    ['Double the frequency. What happens to X<sub>L</sub> and X<sub>C</sub>?', 'X<sub>L</sub> doubles; X<sub>C</sub> halves.'],
    ['At resonance in series LRC, Z = ? φ = ?', 'Z = R (minimum), φ = 0, current maximum.'],
    ['Peak voltage of a 120 V rms outlet?', '120√2 ≈ 170 V.'],
    ['Average power used by an ideal inductor?', 'Zero.']
  ],
  questions: [
    { q: 'The driving frequency doubles. Then:', o: ['X<sub>L</sub> doubles, X<sub>C</sub> halves', 'both double', 'X<sub>L</sub> halves, X<sub>C</sub> doubles', 'both unchanged'], a: 0, why: 'X<sub>L</sub> = ωL ∝ ω and X<sub>C</sub> = 1/(ωC) ∝ 1/ω.' },
    { q: 'At resonance in a series LRC circuit:', o: ['Z = 0', 'Z = R and I is maximum', 'current is zero', 'V leads I by 90°'], a: 1, why: 'X<sub>L</sub> = X<sub>C</sub>, so Z = R. With minimum Z, I is maximum and φ = 0.' },
    { q: 'A 120 V rms outlet has a peak voltage of about:', o: ['85 V', '120 V', '170 V', '240 V'], a: 2, why: 'V = √2 × V<sub>rms</sub> ≈ 170 V.' },
    { q: 'An ideal transformer has 100 primary and 500 secondary turns, with 120 V in. Output?', o: ['24 V', '600 V', '120 V', '60 kV'], a: 1, why: 'V<sub>2</sub> = V<sub>1</sub>(N<sub>2</sub>/N<sub>1</sub>) = 600 V; the current drops by 5 to conserve power.' }
  ],
  claims: [
    { t: 'In series LRC, the amplitudes V<sub>R</sub> + V<sub>L</sub> + V<sub>C</sub> add up to the source amplitude.', truth: false, why: 'They are out of phase, so add them as phasors.' },
    { t: 'Ideal inductors and capacitors use zero average power.', truth: true, why: 'They store energy and give it back every cycle.' },
    { t: 'A capacitor blocks high-frequency AC better than low-frequency AC.', truth: false, why: 'X<sub>C</sub> = 1/(ωC) shrinks as frequency rises.' }
  ]
},
// ---------------------------------------------------------------- 11
{ id: 'maxwell', title: 'Maxwell\'s equations & EM waves', district: 'Maxwell Bay', ev: 8,
  summary: [
    'Four equations describe all of E&M: Gauss (E), Gauss (B), Faraday, and Ampère–Maxwell.',
    'Maxwell added the <b>displacement current</b> ε<sub>0</sub> dΦ<sub>E</sub>/dt: a changing E field makes B, just as a changing B makes E. That keeps Ampère\'s law consistent across a charging capacitor.',
    'Together they predict self-sustaining waves travelling at c = 1/√(μ<sub>0</sub>ε<sub>0</sub>). Light is an EM wave, and no medium is needed.',
    'In a plane wave in vacuum, E and B are perpendicular to each other and to the direction of travel (transverse), <b>in phase</b>, and E = cB. The wave travels along <b>E</b> × <b>B</b>.',
    'EM waves carry energy (Poynting vector S, intensity I) and momentum, so they exert radiation pressure.',
    'The spectrum runs from radio through microwave, infrared, visible (about 400–700 nm), UV and X-rays to gamma rays. All travel at c in vacuum, and c = fλ.'
  ],
  formulas: [
    ['∮<b>E</b>·d<b>A</b> = Q<sub>encl</sub>/ε<sub>0</sub>', 'Gauss\'s law (E)'],
    ['∮<b>B</b>·d<b>A</b> = 0', 'Gauss\'s law (B): no monopoles'],
    ['∮<b>E</b>·d<b>l</b> = −dΦ<sub>B</sub>/dt', 'Faraday\'s law'],
    ['∮<b>B</b>·d<b>l</b> = μ<sub>0</sub>(i<sub>C</sub> + ε<sub>0</sub> dΦ<sub>E</sub>/dt)', 'Ampère–Maxwell law'],
    ['c = 1/√(μ<sub>0</sub>ε<sub>0</sub>), E = cB', 'Wave speed and field ratio'],
    ['<b>S</b> = (1/μ<sub>0</sub>)<b>E</b> × <b>B</b>', 'Poynting vector'],
    ['I = E<sub>max</sub>B<sub>max</sub>/(2μ<sub>0</sub>) = ½ε<sub>0</sub>cE<sub>max</sub>²', 'Intensity'],
    ['p<sub>rad</sub> = I/c <span class="u">(absorbed)</span>, 2I/c <span class="u">(reflected)</span>', 'Radiation pressure'],
    ['c = fλ, v = c/n', 'Waves; speed in a material']
  ],
  example: {
    prompt: 'A laser beam has E<sub>max</sub> = 1000 V/m. Find B<sub>max</sub>, the intensity and the pressure on an absorbing surface.',
    steps: [
      ['B<sub>max</sub> = E<sub>max</sub>/c = 1000/(3.00 × 10<sup>8</sup>) = 3.33 × 10<sup>−6</sup> T', 'E and B are locked together by c'],
      ['I = ½ε<sub>0</sub>cE<sub>max</sub>² = ½(8.854 × 10<sup>−12</sup>)(3.00 × 10<sup>8</sup>)(1.0 × 10<sup>6</sup>) = 1.33 × 10<sup>3</sup> W/m²', 'intensity: the average energy flow'],
      ['p = I/c = 1330/(3.00 × 10<sup>8</sup>)', 'radiation pressure on an absorbing surface'],
      ['p<sub>refl</sub> = 2I/c = 8.9 × 10<sup>−6</sup> Pa', 'a reflecting surface doubles it']
    ],
    answer: 'B<sub>max</sub> = 3.3 μT, I ≈ 1.3 kW/m², p ≈ 4.4 × 10<sup>−6</sup> Pa'
  },
  traps: [
    ['E and B in a light wave are 90° out of phase.', 'In a plane wave in vacuum they peak <b>together</b> (in phase), but they point at 90° to each other.'],
    ['EM waves need a medium, like sound does.', 'They are self-sustaining fields and cross empty space; that is how sunlight reaches us.'],
    ['Displacement current is charge jumping between capacitor plates.', 'No charge crosses the gap. It is a changing E flux that produces B, just like a real current would.']
  ],
  aid: 'Read the four laws as two pairs: "charges make E, no magnetic charges exist" (the Gauss laws) and "changing B makes E, currents and changing E make B" (Faraday and Ampère–Maxwell). The second pair feeding each other is light.',
  terms: [['Displacement current', 'i<sub>D</sub> = ε<sub>0</sub> dΦ<sub>E</sub>/dt'], ['Poynting vector', 'Energy flow per area per time, along E × B'], ['Transverse wave', 'Fields oscillate perpendicular to travel']],
  cards: [
    ['Which Maxwell equation says there are no magnetic monopoles?', 'Gauss\'s law for magnetism: ∮B·dA = 0.'],
    ['Wave travels +z with E along +x. B points…', 'Along +y, since x̂ × ŷ = ẑ.'],
    ['E<sub>max</sub> = 300 V/m. B<sub>max</sub>?', 'E/c = 1.0 × 10<sup>−6</sup> T.'],
    ['Double E<sub>max</sub>. Intensity?', '×4, since I ∝ E<sub>max</sub>².']
  ],
  questions: [
    { q: 'An EM wave has E<sub>max</sub> = 300 V/m. B<sub>max</sub> =', o: ['9.0 × 10<sup>10</sup> T', '1.0 × 10<sup>−6</sup> T', '1.0 × 10<sup>−3</sup> T', '300 T'], a: 1, why: 'B = E/c = 300/(3.0 × 10<sup>8</sup>) = 1.0 × 10<sup>−6</sup> T.' },
    { q: 'Which term lets a changing electric field produce a magnetic field?', o: ['Gauss\'s law for E', 'Faraday\'s law', 'displacement current', 'Gauss\'s law for B'], a: 2, why: 'Maxwell\'s ε<sub>0</sub> dΦ<sub>E</sub>/dt term in the Ampère–Maxwell law.' },
    { q: 'A wave travels in +z with E along +x. B is along:', o: ['+y', '−y', '+z', '−x'], a: 0, why: 'Propagation is along E × B: x̂ × ŷ = ẑ.' },
    { q: 'E<sub>max</sub> of a wave doubles. Its intensity:', o: ['doubles', 'quadruples', 'halves', 'stays the same'], a: 1, why: 'I ∝ E<sub>max</sub>².' }
  ],
  claims: [
    { t: 'In a plane EM wave in vacuum, E and B oscillate in phase.', truth: true, why: 'They reach their maxima at the same place and time.' },
    { t: 'EM waves need a medium to travel through.', truth: false, why: 'They travel through vacuum at c.' },
    { t: 'Displacement current is a real flow of charge across the capacitor gap.', truth: false, why: 'It is a changing electric flux, not moving charge.' }
  ]
}
]
};
