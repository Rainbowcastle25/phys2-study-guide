// The final practice preset is an authored exam based on the instructor’s topic list.
(() => {
  const { number } = typeof module !== 'undefined' ? require('./exam-problems.js') : window.P2Exam;
  const k = 8.99e9, eps0 = 8.854e-12, mu0 = 4 * Math.PI * 1e-7;
  const ex = k * 3e-9 / 0.03 ** 2 / 1e3;
  const ey = k * 5e-9 / 0.04 ** 2 / 1e3;
  const innerCharge = Math.PI * 4e-6 * 0.06 ** 4 / 0.12;
  const totalCharge = Math.PI * 4e-6 * 0.12 ** 3;
  const i1 = 4 / 3, i2 = 10 / 9, i3 = 2 / 9;
  const tauCharge = 20e3 * 80e-6;
  const vSwitch = 12 * (1 - Math.exp(-3.20 / tauCharge));
  const dischargeR = 1 / (1 / 10e3 + 1 / 30e3);
  const wire = -mu0 * 4 / (2 * Math.PI * 0.08);
  const coil = mu0 * 5 * 0.750 / (2 * 0.03);
  const rodEmf = 0.650 * 0.320 * 4.50;
  const rodCurrent = rodEmf / 2.40;
  const decayedCurrent = 2.40 * Math.exp(-0.150 / 0.200);
  const generatorPeak = 120 * 0.0120 * 0.250 * 2 * Math.PI * 60;
  const secondaryRms = generatorPeak / Math.SQRT2 * 150 / 600;

  const problems = [
    {
      topicId: 'efield',
      title: 'Electric field from two charges',
      prompt: 'In the xy-plane, a +3.0 nC charge sits at (−3.0, 0) cm and a −5.0 nC charge sits at (0, +4.0) cm. Find the net electric field at the origin and the force on a −2.0 nC test charge placed there. Take right and up as positive.',
      parts: [['Field component E<sub>x</sub>', 'kN/C', ex, 'Eₓ = k(3.0 nC)/(0.030 m)²'], ['Field component E<sub>y</sub>', 'kN/C', ey, 'The negative source pulls the field toward +y, so Eᵧ = k(5.0 nC)/(0.040 m)²'],
        ['Force component F<sub>x</sub>', 'μN', -2 * ex, 'Fₓ = q₀Eₓ'], ['Force component F<sub>y</sub>', 'μN', -2 * ey, 'Fᵧ = q₀Eᵧ']]
    },
    {
      topicId: 'efield',
      title: 'Gauss’s law for a charged sphere',
      prompt: 'An insulating sphere of radius R = 0.120 m has volume charge density ρ(r) = ρ₀r/R, with ρ₀ = 4.00 μC/m³. Use Gauss’s law to find the signed radial field inside and outside. Take outward as positive.',
      parts: [['Enclosed charge at r = 0.0600 m', 'nC', innerCharge * 1e9, 'Q(r) = ∫₀ʳ (ρ₀r′/R)4πr′² dr′ = πρ₀r⁴/R'], ['Total charge in the sphere', 'nC', totalCharge * 1e9, 'Q(R) = πρ₀R³'],
        ['Radial field at r = 0.0600 m', 'kN/C', innerCharge / (4 * Math.PI * eps0 * 0.06 ** 2) / 1e3, 'E(r) = Q(r)/(4πε₀r²)'], ['Radial field at r = 0.240 m', 'kN/C', totalCharge / (4 * Math.PI * eps0 * 0.24 ** 2) / 1e3, 'Outside, E(r) = Q(R)/(4πε₀r²)']]
    },
    {
      topicId: 'dc',
      title: 'Two-loop Kirchhoff circuit',
      prompt: 'Use Kirchhoff’s junction and loop rules to find I₁, I₂, and I₃. The arrows show the positive reference directions. Both sources are ideal, with their positive terminals toward A. Find the voltage drop across each resistor on paper.',
      figure: { template: 'final-circuit' },
      parts: [['Current I<sub>1</sub>', 'A', i1, 'KCL gives I₁ = I₂ + I₃. The two loop equations are 12 − 4I₁ − 6I₂ = 0 and 6I₂ − 3I₃ − 6 = 0. Solving gives I₁'], ['Current I<sub>2</sub>', 'A', i2, 'Using those same equations gives I₂'], ['Current I<sub>3</sub>', 'A', i3, 'Using those same equations gives I₃'], ['Node voltage V<sub>A</sub> − V<sub>B</sub>', 'V', 6 * i2, 'The drops across the 4 Ω, 6 Ω, and 3 Ω resistors along their current arrows are 5.33 V, 6.67 V, and 0.667 V. V<sub>A</sub> − V<sub>B</sub> = 6I₂'],
        ['Power dissipated by the 4 Ω resistor', 'W', 4 * i1 ** 2, 'P₄ = 4I₁²'], ['Power dissipated by the 6 Ω resistor', 'W', 6 * i2 ** 2, 'P₆ = 6I₂²'], ['Power dissipated by the 3 Ω resistor', 'W', 3 * i3 ** 2, 'P₃ = 3I₃²']]
    },
    {
      topicId: 'dc',
      title: 'RC circuit with a two-position switch',
      prompt: 'An initially uncharged 80.0 μF capacitor is connected to A for 3.20 s, then switched to B. A connects the capacitor to a 12.0 V source through 20.0 kΩ. B disconnects the source and puts 10.0 kΩ and 30.0 kΩ in parallel across the capacitor.',
      figure: { template: 'final-rc-switch' },
      parts: [['Charging time constant', 's', tauCharge, 'τ<sub>A</sub> = (20,000 Ω)(80.0 μF)'], ['Capacitor voltage just before switching to B', 'V', vSwitch, 'V<sub>C</sub>(3.20 s) = 12.0(1 − e<sup>−3.20/τ<sub>A</sub></sup>)'],
        ['Magnitude of the total discharge current just after switching', 'mA', 1e3 * vSwitch / dischargeR, 'At B, R<sub>eq</sub> = (10 kΩ ∥ 30 kΩ) = 7.50 kΩ. The voltage stays continuous, so |i(0⁺)| = V<sub>C</sub>(3.20 s)/R<sub>eq</sub>'], ['Time after switching to reach 2.00 V', 's', dischargeR * 80e-6 * Math.log(vSwitch / 2), 'Solve 2.00 = V<sub>C</sub>(3.20 s)e<sup>−t/(R<sub>eq</sub>C)</sup> for t']]
    },
    {
      topicId: 'bsource',
      title: 'Magnetic field of a moving charge',
      prompt: 'A −2.00 nC particle is at the origin moving along +x at 3.00 × 10<sup>6</sup> m/s. Use the nonrelativistic field of a moving point charge. Take +z out of the page.',
      parts: [['Signed B<sub>z</sub> at (0, +5.00 cm, 0)', 'μT', -0.24, 'At the +y point, v × r̂ points along +z. Multiplying by q &lt; 0 gives B<sub>z</sub> = (μ₀/4π)qv/r²'], ['Signed B<sub>z</sub> at (+8.00 cm, 0, 0) at the same instant', 'μT', 0, 'At the +x point, v and r̂ are parallel, so the cross product gives B<sub>z</sub>']]
    },
    {
      topicId: 'bsource',
      title: 'Magnetic fields from a wire and a loop',
      prompt: 'A long straight wire at x = −8.00 cm, z = 0 carries 4.00 A in the +y direction. A circular coil of 5 turns and radius 3.00 cm lies in the xy-plane centered at the origin. Its current is 0.750 A per turn, counterclockwise viewed from +z. Give signed components at the center of the coil.',
      parts: [['B<sub>z</sub> from the wire', 'μT', wire * 1e6, 'Right of the wire, the field points into the page. B<sub>z</sub> = −μ₀I/(2πr)'], ['B<sub>z</sub> from the coil', 'μT', coil * 1e6, 'A counterclockwise current viewed from +z gives B<sub>z</sub> = +μ₀NI/(2R)'], ['Net B<sub>z</sub>', 'μT', (wire + coil) * 1e6, 'Add the signed field components']]
    },
    {
      topicId: 'bforce',
      title: 'Velocity selector and circular motion',
      prompt: 'A proton enters along +x at 2.40 × 10<sup>5</sup> m/s. A uniform field of 0.180 T points along +z. Choose an electric field along the y-axis so the proton passes undeflected. Then turn the electric field off with the proton at the same speed. Use m<sub>p</sub> = 1.67 × 10<sup>−27</sup> kg and e = 1.60 × 10<sup>−19</sup> C.',
      parts: [['Signed electric field E<sub>y</sub> for zero net force', 'kV/m', 43.2, 'v × B points along −y, so Eᵧ = +vB to cancel the magnetic force'], ['Orbit radius with the electric field off', 'cm', 1.67e-27 * 2.4e5 / (1.60e-19 * 0.180) * 100, 'The magnetic force is centripetal, so r = m<sub>p</sub>v/(eB)'],
        ['Signed magnetic force F<sub>y</sub> at entry', 'fN', -1.60e-19 * 2.40e5 * 0.180 * 1e15, 'Fᵧ = −evB']]
    },
    {
      topicId: 'induction',
      title: 'Motional EMF on conducting rails',
      prompt: 'Horizontal rails 0.320 m apart are connected at the left by a 2.40 Ω resistor. A conducting rod bridges them on the right and slides right at 4.50 m/s in a uniform 0.650 T field out of the page. The rod and rails have negligible resistance.',
      parts: [['Magnitude of the motional EMF', 'V', rodEmf, '|ℰ| = Bℓv'], ['Current through the rod, positive downward', 'A', rodCurrent, 'The flux out of the page increases, so clockwise current goes down the rod. I = |ℰ|/R'],
        ['External force needed to maintain speed, positive rightward', 'N', 0.650 * 0.320 * rodCurrent, 'The magnetic force is leftward. The compensating force is +IℓB'], ['Power dissipated by the resistor', 'W', rodCurrent ** 2 * 2.40, 'P = I²R']]
    },
    {
      topicId: 'inductance',
      title: 'RL decay and mutual induction',
      prompt: 'A primary coil with inductance 0.800 H carries 2.40 A at steady state. A switch disconnects its source at t = 0 and closes a discharge loop with a total resistance of 4.00 Ω. A nearby secondary coil has open terminals and mutual inductance 0.120 H with the primary. Evaluate at t = 0.150 s.',
      parts: [['Primary current', 'A', decayedCurrent, 'τ = L/R = 0.200 s, so i(0.150 s) = 2.40e<sup>−0.150/0.200</sup>'], ['Magnitude of the induced secondary EMF', 'V', 0.120 * decayedCurrent / 0.200, '|ℰ₂| = M|di/dt| = Mi/τ'],
        ['Energy dissipated in the primary loop since t = 0', 'J', 0.5 * 0.800 * (2.40 ** 2 - decayedCurrent ** 2), 'Energy dissipated = ½L(i₀² − i²)']]
    },
    {
      topicId: 'ac',
      title: 'AC generator and ideal transformer',
      prompt: 'A 120-turn generator coil of area 0.0120 m² rotates at 60.0 revolutions per second in a uniform 0.250 T magnetic field. Its generated voltage drives a 600-turn primary on an ideal transformer. The rotation axis is perpendicular to the magnetic field. The 150-turn secondary feeds an 18.0 Ω resistor. Treat the generator as an ideal source.',
      parts: [['Peak generator EMF', 'V', generatorPeak, 'ℰ<sub>peak</sub> = NAB(2πf)'], ['Secondary RMS voltage', 'V', secondaryRms, 'V₂,ᵣₘₛ = (150/600)(ℰ<sub>peak</sub>/√2)'], ['Primary RMS current', 'A', secondaryRms / 18 * 150 / 600, 'I₂,ᵣₘₛ = V₂,ᵣₘₛ/18 Ω. Using ideal power conservation, I₁,ᵣₘₛ = (150/600)I₂,ᵣₘₛ'], ['Average power in the load', 'W', secondaryRms ** 2 / 18, 'P<sub>avg</sub> = V₂,ᵣₘₛ²/R']]
    },
    {
      topicId: 'maxwell',
      title: 'Challenge 1 — Curl of a static electric field',
      proof: 'electrostatic',
      prompt: `<p>Use the vector calculus definitions to prove the following for a static electric field with a smooth potential. Let C be the boundary of S.</p>
        <div class="targets"><math display="block" aria-label="The closed line integral of E dot d l equals the surface integral of the curl of E dot d A, which equals zero">
          <msub><mo>∮</mo><mi>C</mi></msub>
          <mover accent="true"><mi>E</mi><mo>→</mo></mover><mo>⋅</mo><mi mathvariant="normal">d</mi><mover accent="true"><mi>ℓ</mi><mo>→</mo></mover>
          <mo>=</mo><msub><mo>∫</mo><mi>S</mi></msub>
          <mo>(</mo><mo>∇</mo><mo>×</mo><mover accent="true"><mi>E</mi><mo>→</mo></mover><mo>)</mo>
          <mo>⋅</mo><mi mathvariant="normal">d</mi><mover accent="true"><mi>A</mi><mo>→</mo></mover><mo>=</mo><mn>0</mn>
        </math></div>`
    },
    {
      topicId: 'induction',
      title: 'Challenge 2 — Faraday’s law in differential form',
      proof: 'faraday',
      prompt: `<p>Starting from Faraday’s law in integral form for a fixed loop, prove the following.</p>
        <div class="targets"><math display="block" aria-label="Negative partial derivative of B with respect to time equals the curl of E">
          <mo>−</mo><mfrac><mrow><mo>∂</mo><mover accent="true"><mi>B</mi><mo>→</mo></mover></mrow><mrow><mo>∂</mo><mi>t</mi></mrow></mfrac>
          <mo>=</mo><mo>∇</mo><mo>×</mo><mover accent="true"><mi>E</mi><mo>→</mo></mover>
        </math></div>`
    },
    {
      topicId: 'inductance',
      title: 'Challenge 3 — RC and RL circuit equations',
      proof: 'circuits',
      prompt: `<p>Use Kirchhoff’s loop rule to prove these relations for series RC and RL circuits. Apply a constant source at <i>t</i> = 0, starting with an uncharged capacitor or zero inductor current.</p>
        <div class="targets">
          <div class="target-group"><strong>RC</strong>
            <math aria-label="Tau equals R C"><mi>τ</mi><mo>=</mo><mi>R</mi><mi>C</mi></math>
            <math aria-label="q of t equals Q max times one minus e to the power negative t over tau">
              <mi>q</mi><mo>(</mo><mi>t</mi><mo>)</mo><mo>=</mo><msub><mi>Q</mi><mtext>max</mtext></msub>
              <mo>(</mo><mn>1</mn><mo>−</mo><msup><mi>e</mi><mrow><mo>−</mo><mi>t</mi><mo>/</mo><mi>τ</mi></mrow></msup><mo>)</mo>
            </math>
          </div>
          <div class="target-group"><strong>RL</strong>
            <math aria-label="Tau equals L over R"><mi>τ</mi><mo>=</mo><mfrac><mi>L</mi><mi>R</mi></mfrac></math>
            <math aria-label="i of t equals I max times one minus e to the power negative t over tau">
              <mi>i</mi><mo>(</mo><mi>t</mi><mo>)</mo><mo>=</mo><msub><mi>I</mi><mtext>max</mtext></msub>
              <mo>(</mo><mn>1</mn><mo>−</mo><msup><mi>e</mi><mrow><mo>−</mo><mi>t</mi><mo>/</mo><mi>τ</mi></mrow></msup><mo>)</mo>
            </math>
          </div>
        </div>
        <p>Derive the general response after a switch in each circuit. Use the source voltage Vs, the initial charge q0 or current i0, and passive component voltage signs. For RC, show the charge, current, and component voltages. For RL, show the current, flux per turn for N turns with equal flux, back EMF, and component voltages. Show how the general response covers buildup and source-free decay.</p>`
    }
  ];

  function build(topics) {
    return problems.map(({ topicId, parts = [], ...problem }) => ({
      ...problem,
      topic: topics.find(topic => topic.id === topicId),
      parts: parts.map(args => number(...args))
    }));
  }

  const preset = { build, duration: 165 * 60 * 1000 };
  if (typeof module !== 'undefined' && module.exports) module.exports = preset;
  else window.P2FinalExam = preset;
})();
