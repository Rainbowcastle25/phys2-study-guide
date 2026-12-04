// Guide explanations keyed by topic ID and the equation's description in data.js.
// Each step contains an explanation and, where needed, a line of math.
window.P2Derivations = {
  efield: {
    "Coulomb's law (magnitude)": [
      ['Coulomb’s law is a starting law for stationary point charges. The signed vector form uses r̂ from charge 1 to charge 2. Taking the magnitude removes the sign from the charge product.',
        '<b>F</b><sub>2</sub> = kq<sub>1</sub>q<sub>2</sub>r̂/r² → F<sub>2</sub> = k|q<sub>1</sub>q<sub>2</sub>|/r²']
    ],
    'Definition of the electric field': [
      ['The electric field at a point is defined as force per unit positive test charge. Divide the measured force vector by q₀. Take the test charge small enough that its effect on the sources is negligible.']
    ],
    'Point charge; points away from +, toward −': [
      ['Insert the Coulomb force on a positive test charge q₀ into the field definition. The test charge cancels.',
        '<b>E</b> = <b>F</b>/q<sub>0</sub> = (kqq<sub>0</sub>r̂/r²)/q<sub>0</sub> = kqr̂/r²'],
      ['Take the magnitude. The sign of q tells you whether the field points along r̂ or opposite it.',
        'E = k|q|/r²']
    ],
    "Gauss's law": [
      ['Gauss’s law relates the outward electric flux through any closed surface to the charge inside. For a point charge, check it on a concentric sphere: the radial field is constant on the sphere and the area cancels the inverse-square factor.',
        'Φ<sub>E</sub> = (kq/r²)(4πr²) = q/ε<sub>0</sub>']
    ],
    'Infinite line of charge': [
      ['Choose a coaxial Gaussian cylinder of radius r and length ℓ. The radial field crosses the curved side, and it is parallel to the two caps.',
        'Φ<sub>E</sub> = E(2πrℓ)'],
      ['The enclosed charge is λℓ. Substitute into Gauss’s law and cancel ℓ. Here E is the outward radial component.',
        'E(2πrℓ) = λℓ/ε<sub>0</sub> → E = λ/(2πε<sub>0</sub>r)']
    ],
    'Infinite sheet of charge': [
      ['Use a Gaussian pillbox straddling the sheet with cap area A. By symmetry the field is perpendicular to the sheet and has the same outward component at both caps.',
        'Φ<sub>E</sub> = 2EA'],
      ['The sheet contributes σA through the pillbox. Apply Gauss’s law and solve for the component pointing away from the sheet.',
        '2EA = σA/ε<sub>0</sub> → E = σ/(2ε<sub>0</sub>)']
    ],
    'Just outside a conductor': [
      ['Straddle the surface with a very thin pillbox. In electrostatic equilibrium, the field inside the metal is zero, so only the outer face contributes.',
        'Φ<sub>E</sub> = EA'],
      ['The pillbox encloses σA. Solve Gauss’s law for the component along the outward normal.',
        'EA = σA/ε<sub>0</sub> → E = σ/ε<sub>0</sub>']
    ],
    'Inside a uniformly charged solid sphere': [
      ['A concentric Gaussian sphere inside the material encloses the same fraction of the total charge as its fraction of the total volume.',
        'Q<sub>encl</sub> = Q(r/R)³'],
      ['The radial field is constant on the Gaussian surface. Apply Gauss’s law, divide by its area, and use k = 1/(4πε₀).',
        'E(4πr²) = Q(r/R)³/ε<sub>0</sub> → E = kQr/R³']
    ],
    'Dipole p = qd in a uniform field': [
      ['The forces ±qE are equal and opposite. Their lines of action are separated by d sin θ, where θ is the angle between the dipole and the field.',
        'τ = qEd sin θ = pE sin θ'],
      ['The direction follows <b>p</b> × <b>E</b>, and the torque tends to decrease θ. Use τ<sub>θ</sub> = −dU/dθ and set U = 0 at 90°.',
        'U = −pE cos θ = −<b>p</b>·<b>E</b>']
    ]
  },
  potential: {
    'Two point charges (U = 0 at r = ∞)': [
      ['Use U = q₂V₁. The potential of q₁ at q₂ is kq₁/r with zero at infinity. Keep both charge signs.',
        'U = q<sub>2</sub>(kq<sub>1</sub>/r) = kq<sub>1</sub>q<sub>2</sub>/r']
    ],
    'Point charge (sign of q included)': [
      ['Set the reference at infinity and integrate the signed radial electric field from infinity to r.',
        'V(r) = −∫<sub>∞</sub><sup>r</sup> (kq/s²) ds = [kq/s]<sub>∞</sub><sup>r</sup> = kq/r']
    ],
    'Many charges: scalar sum': [
      ['Electric fields superpose. Since the potential difference is a line integral of the field, the integral of the sum is the sum of the integrals. Use the same zero at infinity for each charge.',
        'V = ΣV<sub>i</sub> = Σ kq<sub>i</sub>/r<sub>i</sub>']
    ],
    'Potential difference from E': [
      ['The field does work W = ∫F·dℓ, so the change in potential energy is −W. Divide by the test charge and use F = qE.',
        'ΔV = ΔU/q = −W/q = −∫<sub>a</sub><sup>b</sup> <b>E</b>·d<b>ℓ</b>']
    ],
    'Uniform field, moving distance d along E': [
      ['For displacement along a uniform field, the dot product in the potential integral is E dℓ and E is constant.',
        'ΔV = −∫<sub>0</sub><sup>d</sup> E dℓ = −Ed']
    ],
    'Field from potential': [
      ['Take a small displacement along x with y and z fixed. The potential integral becomes dV = −Eₓ dx. Divide by dx to get the x-component.',
        'E<sub>x</sub> = −∂V/∂x']
    ],
    'Work–energy for a charge': [
      ['If only the electric force does work, the kinetic-energy gain is the potential-energy loss. Replace ΔU with qΔV.',
        'ΔK = W = −ΔU = −qΔV']
    ],
    'Energy gained by e through 1 V': [
      ['One electronvolt is the energy gained by a charge of magnitude e across an accelerating potential difference of magnitude 1 V. Multiply e by 1 J/C.',
        '1 <span class="u">eV</span> = (1.602 × 10<sup>−19</sup> <span class="u">C</span>)(1 <span class="u">J/C</span>) = 1.602 × 10<sup>−19</sup> <span class="u">J</span>']
    ]
  },
  capacitance: {
    'Definition (farad = C/V)': [
      ['Capacitance measures the charge magnitude Q on one plate for a given voltage magnitude between the plates. The ratio Q/V<sub>ab</sub> defines C when a is the positive plate.']
    ],
    'Parallel plates': [
      ['Neglect edge effects. Each plate contributes σ/(2ε₀) between the plates, in the same direction as the other plate’s contribution.',
        'E = σ/ε<sub>0</sub> = Q/(ε<sub>0</sub>A)'],
      ['The voltage magnitude is Ed. Divide Q by that voltage.',
        'C = Q/(Ed) = ε<sub>0</sub>A/d']
    ],
    'Spherical capacitor': [
      ['For concentric conductors of radii a and b, Gauss’s law between them gives E = Q/(4πε₀r²). Integrate outwards from the positive inner conductor to get the voltage magnitude.',
        'V<sub>a</sub> − V<sub>b</sub> = ∫<sub>a</sub><sup>b</sup> E dr = Q(1/a − 1/b)/(4πε<sub>0</sub>)'],
      ['Divide the inner conductor’s charge magnitude by that voltage.',
        'C = Q/(V<sub>a</sub> − V<sub>b</sub>) = 4πε<sub>0</sub>ab/(b − a)']
    ],
    'Cylindrical capacitor, per length': [
      ['For long coaxial conductors, Gauss’s law gives E = λ/(2πε₀r) between radii a and b. Integrate that field outwards from the positive inner conductor.',
        'V<sub>a</sub> − V<sub>b</sub> = [λ/(2πε<sub>0</sub>)] ln(b/a)'],
      ['Use Q = λL and divide the capacitance by L.',
        'C/L = λ/(V<sub>a</sub> − V<sub>b</sub>) = 2πε<sub>0</sub>/ln(b/a)']
    ],
    'Series (same Q)': [
      ['An initially neutral, isolated junction between capacitors stays neutral, so the charge magnitude Q is the same on each. The voltage drops add.',
        'V = ΣV<sub>i</sub> = Q Σ(1/C<sub>i</sub>)'],
      ['Set V = Q/C<sub>eq</sub> and cancel Q.',
        '1/C<sub>eq</sub> = Σ(1/C<sub>i</sub>)']
    ],
    'Parallel (same V)': [
      ['Each capacitor is across the same voltage. Add the charge on all plates attached to the positive node.',
        'Q = ΣQ<sub>i</sub> = V ΣC<sub>i</sub>'],
      ['Divide the total charge by V.',
        'C<sub>eq</sub> = Q/V = ΣC<sub>i</sub>']
    ],
    'Stored energy': [
      ['Charging from zero to Q takes work. At intermediate charge q, the voltage is q/C, so adding dq costs dU = (q/C)dq.',
        'U = ∫<sub>0</sub><sup>Q</sup> (q/C) dq = Q²/(2C)'],
      ['Use Q = CV to get the voltage forms.',
        'U = ½CV² = ½QV']
    ],
    'Energy density in vacuum': [
      ['Use a vacuum parallel-plate capacitor with negligible edge effects. Substitute C = ε₀A/d and V = Ed into its stored energy.',
        'U = ½CV² = ½ε<sub>0</sub>E²(Ad)'],
      ['Divide by the field-filled volume Ad.',
        'u = ½ε<sub>0</sub>E²']
    ],
    'With a dielectric': [
      ['A linear dielectric has permittivity ε = Kε₀ by definition of K. When it fills a parallel-plate gap, the field for a given free surface charge is σ/ε.',
        'V = Ed = Qd/(εA)'],
      ['Divide by that voltage at fixed Q, or replace ε₀ by ε in the empty-gap capacitance.',
        'C = εA/d = K C<sub>0</sub>']
    ]
  },
  current: {
    'Current and drift velocity': [
      ['Current is charge crossing a section per unit time. In time dt, carriers within a slab of volume A v<sub>d</sub> dt cross the section.',
        '|dQ| = n|q| A v<sub>d</sub> dt'],
      ['Divide by dt for the current magnitude. The conventional current is opposite the drift for negative carriers.',
        '|I| = n|q|v<sub>d</sub>A']
    ],
    'Current density': [
      ['For uniform current perpendicular to area A, current density is current per unit area. The sign and direction come from the carrier charge and drift velocity.',
        '<b>J</b> = nq <b>v</b><sub>d</sub>, |<b>J</b>| = |I|/A']
    ],
    'Resistance of a uniform wire': [
      ['For a uniform ohmic wire, the local law is E = ρJ. Use J = I/A and the voltage drop V = EL.',
        'V = ρ(I/A)L'],
      ['Divide by I to obtain the resistance.',
        'R = V/I = ρL/A']
    ],
    'Temperature dependence': [
      ['Approximate ρ(T) by its tangent line at T₀. The temperature coefficient α is the slope divided by the reference resistivity ρ₀.',
        'ρ(T) ≈ ρ<sub>0</sub> + (αρ<sub>0</sub>)(T − T<sub>0</sub>)'],
      ['Factor out ρ₀. The approximation applies over a temperature range where the slope is nearly constant.',
        'ρ(T) ≈ ρ<sub>0</sub>[1 + α(T − T<sub>0</sub>)]']
    ],
    "Ohm's law": [
      ['For an ohmic component at fixed temperature, the measured voltage drop is proportional to the current. The constant slope of the V versus I graph is R.',
        'V/I = R → V = IR']
    ],
    'Potential rise across an ideal battery from − to +': [
      ['The emf is the energy the battery supplies per unit charge. An ideal battery has no internal voltage drop, so crossing from its negative terminal to its positive terminal gives that full rise.',
        'ΔV = ε']
    ],
    'Power': [
      ['Measure V from the − terminal to the + terminal and take I positive as it enters +. Charge dq entering + transfers energy dU = V dq to the component. Divide by time and use I = dq/dt.',
        'P = dU/dt = VI'],
      ['For an ohmic resistor, substitute V = IR or I = V/R.',
        'P = I²R = V²/R']
    ],
    'Power supplied by an ideal battery': [
      ['The energy supplied per unit charge is the emf ε. Multiply by the rate I at which charge flows, with I positive when the battery delivers current.',
        'P<sub>source</sub> = dU/dt = ε(dq/dt) = εI']
    ]
  },
  dc: {
    Series: [
      ['The same current I passes through every series resistor. Add the voltage drops and apply Ohm’s law to each resistor.',
        'V = ΣV<sub>i</sub> = I ΣR<sub>i</sub>'],
      ['Divide the total voltage drop by I.',
        'R<sub>eq</sub> = ΣR<sub>i</sub>']
    ],
    Parallel: [
      ['The voltage V is the same across each branch. Add the branch currents using the junction rule.',
        'I = ΣI<sub>i</sub> = V Σ(1/R<sub>i</sub>)'],
      ['Set I = V/R<sub>eq</sub> and cancel V.',
        '1/R<sub>eq</sub> = Σ(1/R<sub>i</sub>)']
    ],
    'Junction rule': [
      ['Charge conservation gives the rate of charge buildup at a junction as the incoming current minus the outgoing current. In the lumped circuit model, an ideal junction stores no charge.',
        'dQ/dt = ΣI<sub>in</sub> − ΣI<sub>out</sub> = 0']
    ],
    'Loop rule': [
      ['In a circuit with no changing external magnetic flux through the loop, voltage changes from returning to the same point telescope to zero. Use signed rises and drops as you trace the loop.',
        'Σ<sub>loop</sub> ΔV = 0']
    ],
    'Time constant': [
      ['For charging, the loop law gives ε − R dq/dt − q/C = 0. Define the remaining charge shortfall x = Cε − q.',
        'dx/dt = −x/(RC)'],
      ['The solution is proportional to exp(−t/(RC)). Comparing its exponent with −t/τ gives τ = RC. Discharge has the same decay rate.']
    ],
    Charging: [
      ['Use Kirchhoff’s loop rule with i = dq/dt and V<sub>C</sub> = q/C.',
        'dq/dt = (Cε − q)/(RC)'],
      ['The shortfall Cε − q decays exponentially with time constant RC. Set q(0) = 0 for an initially uncharged capacitor.',
        'Cε − q = Cε e<sup>−t/RC</sup> → q = Cε(1 − e<sup>−t/RC</sup>)']
    ],
    'Charging current': [
      ['Start with the charging solution for q(t) and differentiate with respect to time.',
        'i = dq/dt = (Cε/RC)e<sup>−t/RC</sup> = (ε/R)e<sup>−t/RC</sup>']
    ],
    Discharging: [
      ['With the source disconnected and the capacitor discharging through R, the positive plate loses charge. Its current into the resistor is q/(RC).',
        'dq/dt = −q/(RC)'],
      ['Integrate dq/q = −dt/(RC) from q(0) = Q₀.',
        'ln(q/Q<sub>0</sub>) = −t/(RC) → q = Q<sub>0</sub>e<sup>−t/RC</sup>']
    ],
    'Discharging current': [
      ['Differentiate the discharging charge q(t). With i defined as dq/dt on the positive plate, the current is negative because that plate is losing charge.',
        'i = dq/dt = −[Q<sub>0</sub>/(RC)]e<sup>−t/RC</sup>']
    ]
  },
  bforce: {
    'Magnetic force on a charge': [
      ['This is the magnetic part of the Lorentz force law, a starting law. The cross product is perpendicular to both the velocity and field. Use the right-hand rule for positive q and reverse it for negative q.']
    ],
    Magnitude: [
      ['The magnitude of a cross product is the product of the vector lengths times sin φ, where φ is the angle between the velocity and the field. Take the absolute value of the charge.',
        'F = |q| |<b>v</b> × <b>B</b>| = |q|vB sin φ']
    ],
    'Radius of circular motion': [
      ['For velocity perpendicular to a uniform B, the magnetic force supplies the centripetal force. If the trajectory is a helix, use the perpendicular speed v<sub>⊥</sub> for the radius.',
        '|q|vB = mv²/r → r = mv/(|q|B)']
    ],
    'Cyclotron angular frequency': [
      ['Angular speed for circular motion is v/r. Substitute the orbit radius and cancel the transverse speed.',
        'ω = v/r = v/(mv/(|q|B)) = |q|B/m']
    ],
    'Force on a straight wire': [
      ['Each moving carrier feels the Lorentz force. A straight segment of length L and area A contains nAL carriers in a uniform magnetic field.',
        '<b>F</b> = nALq <b>v</b><sub>d</sub> × <b>B</b>'],
      ['Use the signed current density n q v<sub>d</sub> and point the length vector along conventional current. Then nALq <b>v</b><sub>d</sub> = I<b>L</b>.']
    ],
    'Torque on a current loop': [
      ['For a rectangular turn with sides a and b, the forces on opposite sides form a couple. Choose the tilt axis parallel to the force-carrying sides of length a. Each force has magnitude IaB, and their lever-arm separation is b sin φ.',
        'τ = (IaB)b sin φ = IAB sin φ'],
      ['Multiply by N for identical turns and define μ = NIA, with μ⃗ normal to the loop by the right-hand rule. The torque direction is μ⃗ × B⃗.']
    ],
    'Potential energy of a loop': [
      ['The torque component along increasing angle φ is −μB sin φ. Because τ<sub>φ</sub> = −dU/dφ, integrate with U = 0 at φ = 90°.',
        'U = ∫<sub>π/2</sub><sup>φ</sup> μB sin θ dθ = −μB cos φ = −<b>μ</b>·<b>B</b>']
    ],
    'Magnetic flux (weber)': [
      ['Flux is defined by the normal component of the field crossing a surface. Each area element contributes B cos φ dA, where φ is measured from that element’s area normal. Sum over the surface.']
    ],
    "Gauss's law for magnetism": [
      ['This is a Maxwell equation. For any closed surface, the outward magnetic flux equals the inward flux. The differential form says the magnetic field has zero divergence, so the divergence theorem gives zero net flux.',
        '∮<b>B</b>·d<b>A</b> = ∫(∇·<b>B</b>) dV = 0']
    ],
    'Velocity selector': [
      ['Set up crossed fields and choose the beam direction so the electric force opposes the magnetic force. For an undeflected charge moving perpendicular to B, their magnitudes match.',
        '|q|E = |q|vB → v = E/B']
    ]
  },
  bsource: {
    'Biot–Savart law': [
      ['Use this starting law for the magnetic field of a steady current. The vector r̂ points from the current element to the observation point. The cross product sets the direction and gives a sin θ factor. Integrate d<b>B</b> over the current path.']
    ],
    'Long straight wire': [
      ['Start from Biot–Savart. Let r be the perpendicular distance from the wire and z the position along the wire, measured from the closest point. A source element has length dz and sits at distance s = √(r² + z²). The angle factor is sin θ = r/s.',
        'dB = (μ<sub>0</sub>I/4π)(dz sin θ/s²) = (μ<sub>0</sub>I/4π) r dz/(r² + z²)<sup>3/2</sup>'],
      ['All the elements give a field in the same direction around the wire. For a wire that extends effectively to infinity on both sides, integrate from z = −∞ to +∞. The antiderivative of the geometric factor is',
        '∫ r dz/(r² + z²)<sup>3/2</sup> = z/[r√(r² + z²)] + C'],
      ['At the two limits, the antiderivative without its constant is +1/r and −1/r. Subtract to get 2/r, then multiply by the prefactor.',
        'B = (μ<sub>0</sub>I/4π)[1/r − (−1/r)] = μ<sub>0</sub>I/(2πr)']
    ],
    'Center of N circular loops': [
      ['At the center, each current element is perpendicular to the radius and contributes along the same axis. Biot–Savart gives',
        'dB = (μ<sub>0</sub>I/4πR²) dℓ'],
      ['The integral of dℓ around one turn is 2πR. Add N identical, closely stacked turns.',
        'B = N(μ<sub>0</sub>I/4πR²)(2πR) = μ<sub>0</sub>NI/(2R)']
    ],
    'On the axis of a loop': [
      ['Every segment is at distance s = √(x² + R²), perpendicular to its displacement to the observation point. Biot–Savart gives magnitude μ₀I dℓ/(4πs²).'],
      ['Opposite segments cancel their transverse components. The axial component is R/s times the magnitude. Integrate dℓ around 2πR.',
        'B<sub>x</sub> = (μ<sub>0</sub>I/4πs²)(R/s)(2πR) = μ<sub>0</sub>IR²/[2(x² + R²)<sup>3/2</sup>]']
    ],
    'Force between parallel wires': [
      ['The first long wire produces B = μ₀I/(2πr) at the second wire. The field is perpendicular to the second wire’s current I′, so its force magnitude on length L is I′LB.',
        'F/L = I′B = μ<sub>0</sub>II′/(2πr)'],
      ['Apply the right-hand rule for attraction with parallel currents and repulsion with antiparallel currents.']
    ],
    "Ampère's law": [
      ['For time-independent fields, the electric-flux derivative is zero. Ampère–Maxwell’s law reduces to the line integral equaling μ₀ times the enclosed current. Choose the positive current direction by the right-hand rule around the loop.']
    ],
    'Long solenoid (n = turns per length)': [
      ['Choose an Ampèrian rectangle with length ℓ parallel to the axis. The inside segment contributes Bℓ. The exterior field is negligible for an ideal long solenoid. The two short sides are perpendicular to the field.'],
      ['The rectangle encloses nℓ turns carrying I. Apply Ampère’s law and cancel ℓ.',
        'Bℓ = μ<sub>0</sub>nℓI → B = μ<sub>0</sub>nI']
    ],
    Toroid: [
      ['Choose a circular Ampèrian loop of radius r within the winding of an ideal toroid. The tangential field has constant magnitude on the loop, which encloses N turns carrying I.',
        'B(2πr) = μ<sub>0</sub>NI → B = μ<sub>0</sub>NI/(2πr)']
    ],
    'Inside a uniform wire (r < R)': [
      ['Inside a wire of radius R with uniform current density, the current enclosed by a concentric circle of radius r scales with the area.',
        'I<sub>encl</sub> = I(πr²)/(πR²)'],
      ['The field is tangent and constant on the circle. Substitute the enclosed current into Ampère’s law and divide by the circumference.',
        'B(2πr) = μ<sub>0</sub>Ir²/R² → B = μ<sub>0</sub>Ir/(2πR²)']
    ]
  },
  induction: {
    "Faraday's law": [
      ['Faraday’s law is a starting law. The induced emf around a single loop is the negative time derivative of its magnetic flux. Choose the loop orientation and area normal with the right-hand rule. The minus sign gives Lenz’s direction.']
    ],
    'N-turn coil': [
      ['The emfs of series turns add. When the same flux Φ<sub>B</sub> crosses each turn, the flux linkage is NΦ<sub>B</sub>. Differentiate with constant N.',
        'ε = −d(NΦ<sub>B</sub>)/dt = −N dΦ<sub>B</sub>/dt']
    ],
    'Uniform B, flat area': [
      ['Start with the magnetic flux integral. A flat surface has a constant normal, and uniform B makes B cos φ constant across it. Integrate dA to get A.',
        'Φ<sub>B</sub> = ∫ B cos φ dA = BA cos φ']
    ],
    'Motional EMF (v, B, L mutually ⊥)': [
      ['A bar of length L moving at speed v on rails sweeps out area at rate Lv. With uniform B normal to the loop, Φ<sub>B</sub> = BA.',
        '|ε| = |dΦ<sub>B</sub>/dt| = B dA/dt = BLv']
    ],
    'General motional EMF': [
      ['The magnetic force per unit charge from motion of a circuit element is <b>v</b> × <b>B</b>. Take its component along the element, then integrate around the moving circuit to get the motional contribution to emf.',
        'ε<sub>mot</sub> = ∮(<b>v</b> × <b>B</b>)·d<b>ℓ</b>']
    ],
    'Induced electric field': [
      ['For a stationary loop, its emf is the work per unit charge around the path from the electric field, ∮E⃗·dℓ⃗. Equate that emf to Faraday’s flux derivative.',
        '∮<b>E</b>·d<b>ℓ</b> = ε = −dΦ<sub>B</sub>/dt']
    ],
    'Rotating-coil generator': [
      ['Set t = 0 when the normal is aligned with the field. With constant angular speed ω, the flux per turn is BA cos(ωt).'],
      ['Differentiate the flux and multiply by −N.',
        'ε = −N d[BA cos(ωt)]/dt = NBAω sin(ωt)']
    ]
  },
  inductance: {
    'Mutual inductance': [
      ['The flux linkage in coil 2 due to current in coil 1 is N₂Φ<sub>B2</sub> = Mi₁. Substitute this linkage into Faraday’s law and assume fixed geometry and constant M.',
        'ε<sub>2</sub> = −d(Mi<sub>1</sub>)/dt = −M di<sub>1</sub>/dt']
    ],
    'Definition of M': [
      ['With fixed geometry and a linear magnetic response, coil 1’s contribution to the flux through coil 2 is proportional to i₁. The constant of proportionality between flux linkage and i₁ defines M.',
        'N<sub>2</sub>Φ<sub>B2</sub> = Mi<sub>1</sub> → M = N<sub>2</sub>Φ<sub>B2</sub>/i<sub>1</sub>']
    ],
    'Self-induced EMF': [
      ['Use the self-flux linkage NΦ<sub>B</sub> = Li in Faraday’s law. With constant inductance, L comes out of the derivative.',
        'ε = −d(Li)/dt = −L di/dt']
    ],
    'Definition of L (henry)': [
      ['For a coil of fixed geometry in a linear medium, its own current produces a flux linkage proportional to i. That ratio defines L.',
        'NΦ<sub>B</sub> = Li → L = NΦ<sub>B</sub>/i']
    ],
    'Long solenoid': [
      ['Using n = N/ℓ, Ampère’s law gives B = μ₀Ni/ℓ inside a long air-core solenoid. The field is normal to each turn, so Φ<sub>B</sub> = BA.',
        'NΦ<sub>B</sub> = NBA = μ<sub>0</sub>N²Ai/ℓ'],
      ['Divide the flux linkage by the current.',
        'L = NΦ<sub>B</sub>/i = μ<sub>0</sub>N²A/ℓ']
    ],
    'Energy stored': [
      ['The voltage across an ideal inductor in the passive sign convention is L di/dt. Its absorbed power is p = iL di/dt, so during a current change dU = Li di.',
        'U = ∫<sub>0</sub><sup>I</sup> Li di = ½LI²']
    ],
    'Magnetic energy density': [
      ['Use an ideal long air-core solenoid with length ℓ. From its inductance, U = ½(μ₀N²A/ℓ)I². Express it in terms of B = μ₀NI/ℓ and the field volume Aℓ.',
        'U = [B²/(2μ<sub>0</sub>)]Aℓ'],
      ['Divide by the volume to get the energy density in vacuum.',
        'u = U/(Aℓ) = B²/(2μ<sub>0</sub>)']
    ],
    'RL current growth': [
      ['Apply the loop rule to a battery, resistor, and inductor in series. The final current is ε/R.',
        'L di/dt = ε − Ri'],
      ['The shortfall ε/R − i decays at rate R/L, so τ = L/R. For i(0) = 0, the initial shortfall is ε/R.',
        'ε/R − i = (ε/R)e<sup>−t/τ</sup> → i = (ε/R)(1 − e<sup>−t/τ</sup>)']
    ],
    'RL decay': [
      ['With the source removed and a closed path through R still available, the loop equation is L di/dt + Ri = 0.',
        'di/i = −(R/L) dt'],
      ['Integrate using i(0) = I₀ and set τ = L/R.',
        'ln(i/I<sub>0</sub>) = −t/τ → i = I<sub>0</sub>e<sup>−t/τ</sup>']
    ],
    'LC oscillation': [
      ['In an ideal LC loop, the capacitor voltage and inductor voltage sum to zero. Choose the signed current as dq/dt, where q is the charge on the plate current enters.',
        'L d²q/dt² + q/C = 0'],
      ['Compare with the simple harmonic equation d²q/dt² = −ω²q.',
        'ω² = 1/(LC) → ω = 1/√(LC)']
    ]
  },
  ac: {
    'Rms values': [
      ['Root-mean-square means square the waveform, average over a cycle, then take the square root. For a sinusoid, the cycle average of cos² is ½.',
        'V<sub>rms</sub> = √⟨V² cos²(ωt)⟩ = V/√2'],
      ['Apply the same averaging to the sinusoidal current.',
        'I<sub>rms</sub> = I/√2']
    ],
    'Inductive reactance': [
      ['Take the current as i(t) = I cos(ωt) and use the inductor’s voltage drop v<sub>L</sub> = L di/dt.',
        'v<sub>L</sub> = −ωLI sin(ωt)'],
      ['Divide voltage amplitude ωLI by current amplitude I. The voltage leads the current by 90°.',
        'X<sub>L</sub> = ωL']
    ],
    'Capacitive reactance': [
      ['Since i = C dv<sub>C</sub>/dt, integrate i(t) = I cos(ωt) and use the zero-mean AC voltage.',
        'v<sub>C</sub> = [I/(ωC)] sin(ωt)'],
      ['Divide the voltage amplitude by I. The voltage lags the current by 90°.',
        'X<sub>C</sub> = 1/(ωC)']
    ],
    'Series LRC impedance': [
      ['Use current as the phase reference. The resistor voltage is IR along the current phasor. The inductor and capacitor contribute opposing perpendicular voltages, leaving I(X<sub>L</sub> − X<sub>C</sub>).'],
      ['Use the Pythagorean theorem for the source voltage amplitude and divide by I.',
        'Z = V/I = √[R² + (X<sub>L</sub> − X<sub>C</sub>)²]']
    ],
    'Amplitude (or rms) relation': [
      ['The series phasor sum gives voltage amplitude I times the impedance magnitude Z. Dividing voltage and current amplitudes by √2 gives the corresponding relation for RMS values.',
        'V = IZ, V<sub>rms</sub> = I<sub>rms</sub>Z']
    ],
    'Phase angle of V relative to I': [
      ['The voltage phasor has a component IR parallel to the current and a perpendicular component I(X<sub>L</sub> − X<sub>C</sub>). The tangent is the ratio of those components.',
        'tan φ = I(X<sub>L</sub> − X<sub>C</sub>)/(IR) = (X<sub>L</sub> − X<sub>C</sub>)/R'],
      ['Positive φ means the source voltage leads the current. Negative φ means it lags.']
    ],
    'Average power; cos φ = R/Z': [
      ['Instantaneous power is v(t)i(t). Multiply V cos(ωt + φ) by I cos(ωt). The product-to-sum identity gives a constant term (VI/2)cos φ and a double-frequency term whose cycle average is zero.',
        'P<sub>av</sub> = (VI/2) cos φ = V<sub>rms</sub>I<sub>rms</sub> cos φ'],
      ['In a series RLC circuit, the voltage phasor’s adjacent side is IR and its magnitude is IZ. Their ratio is cos φ = R/Z.']
    ],
    Resonance: [
      ['In series resonance the inductive and capacitive reactances cancel, leaving Z = R. Equate their magnitudes and solve for the positive angular frequency.',
        'ω<sub>0</sub>L = 1/(ω<sub>0</sub>C) → ω<sub>0</sub> = 1/√(LC)']
    ],
    'Ideal transformer': [
      ['For perfect coupling, the same changing flux passes through every turn of both windings. Faraday’s law gives the same voltage magnitude per turn.',
        'V<sub>2</sub>/V<sub>1</sub> = N<sub>2</sub>/N<sub>1</sub>'],
      ['Instantaneous input and output power match in an ideal transformer. Since the voltage ratio is constant, the current ratio must be its reciprocal. The same relations apply to RMS magnitudes.',
        'V<sub>1</sub>I<sub>1</sub> = V<sub>2</sub>I<sub>2</sub>']
    ]
  },
  maxwell: {
    "Gauss's law (E)": [
      ['This Maxwell equation connects electric field divergence to charge density. Apply the divergence theorem over the enclosed volume and integrate density to get Q<sub>encl</sub>.',
        '∮<b>E</b>·d<b>A</b> = ∫(∇·<b>E</b>) dV = ∫(ρ/ε<sub>0</sub>) dV = Q<sub>encl</sub>/ε<sub>0</sub>']
    ],
    "Gauss's law (B): no monopoles": [
      ['This Maxwell equation says ∇·B⃗ = 0. By the divergence theorem, the volume integral of that divergence equals the net flux through the bounding surface.',
        '∮<b>B</b>·d<b>A</b> = ∫(∇·<b>B</b>) dV = 0']
    ],
    "Faraday's law": [
      ['In differential form, Faraday’s law relates the curl of E⃗ to −∂B⃗/∂t. For a fixed loop, apply Stokes’s theorem and move the time derivative outside the surface integral.',
        '∮<b>E</b>·d<b>ℓ</b> = −d/dt ∫<b>B</b>·d<b>A</b> = −dΦ<sub>B</sub>/dt']
    ],
    'Ampère–Maxwell law': [
      ['A charging capacitor shows why the current term needs a partner. One surface spanning the loop cuts the wire. Another spans the gap, where the changing electric flux gives the same current through ε₀ dΦ<sub>E</sub>/dt.'],
      ['Gauss’s law relates electric flux to charge. When charge enters the capacitor at rate i, Φ<sub>E</sub> = Q/ε₀ for the ideal gap field. Differentiating gives displacement current i<sub>d</sub> = ε₀ dΦ<sub>E</sub>/dt.'],
      ['Maxwell’s law adds conduction current and displacement current for the chosen surface.',
        '∮<b>B</b>·d<b>ℓ</b> = μ<sub>0</sub>(i<sub>C</sub> + i<sub>d</sub>)']
    ],
    'Wave speed and field ratio': [
      ['In vacuum, combine Faraday’s law and Ampère–Maxwell with zero conduction current. For a transverse plane wave traveling along x, differentiating the curl equations gives',
        '∂²E/∂x² = μ<sub>0</sub>ε<sub>0</sub> ∂²E/∂t²'],
      ['The coefficient is 1/c² in the wave equation. For the traveling wave, Faraday’s law also gives kE = ωB in magnitude.',
        'c = 1/√(μ<sub>0</sub>ε<sub>0</sub>), E/B = ω/k = c']
    ],
    'Poynting vector': [
      ['Differentiate u = ½(ε₀E² + B²/μ₀). Use Ampère–Maxwell for ∂E⃗/∂t and Faraday for ∂B⃗/∂t. Combine the curl terms using ∇·(E⃗ × B⃗) = B⃗·(∇ × E⃗) − E⃗·(∇ × B⃗).',
        '∂u/∂t = −<b>J</b>·<b>E</b> − (1/μ<sub>0</sub>)∇·(<b>E</b> × <b>B</b>)'],
      ['The first term is work on matter per volume. The second is −∇·S⃗, the rate of energy lost to outward flow. Read off the energy flux.',
        '<b>S</b> = (1/μ<sub>0</sub>)<b>E</b> × <b>B</b>']
    ],
    Intensity: [
      ['In a sinusoidal plane wave in vacuum, E⃗ and B⃗ are perpendicular and in phase, so S = (E<sub>max</sub>B<sub>max</sub>/μ₀) cos²(kx − ωt). The cycle average of cos² is ½.',
        'I = ⟨S⟩ = E<sub>max</sub>B<sub>max</sub>/(2μ<sub>0</sub>)'],
      ['Use B<sub>max</sub> = E<sub>max</sub>/c and 1/(μ₀c) = ε₀c.',
        'I = ½ε<sub>0</sub>cE<sub>max</sub>²']
    ],
    'Radiation pressure': [
      ['At normal incidence, the wave carries momentum equal to its energy divided by c. Energy arrives per area per time at rate I, so a fully absorbing surface gains momentum per area per time I/c.',
        'p<sub>abs</sub> = F/A = I/c'],
      ['Perfect reflection reverses the wave’s momentum, giving twice the transfer to the surface.',
        'p<sub>refl</sub> = 2I/c']
    ],
    'Waves; speed in a material': [
      ['A wave pattern advances one wavelength λ in one period T. Use f = 1/T.',
        'v = λ/T = fλ'],
      ['Set v = c in vacuum. In a material, refractive index is defined as n = c/v, so v = c/n. The frequency stays the same across a stationary boundary and wavelength changes.']
    ]
  }
};
