# Physics 2 extra-credit study site

"Field notebook" study guide for the University Physics II final (Creative
Physics II Study Guide extra credit, due Dec 1 2026). Plain static HTML with no
build step: open `index.html` in a browser.

Live site: https://rainbowcastle25.github.io/phys2-study-guide/ (GitHub Pages,
deployed from `main`).

## Pages

- `index.html`: how to use the guide (required by the assignment), topic list,
  problem-solving plan, constants, contributions.
- `guide.html`: concept map plus all 11 topics, each with a summary, key
  equations, a worked example, common traps, a memory aid and key terms.
- `youtube.html`: video references by topic, practice problems with revealable
  worked solutions, and review notes.
- `formulas.html`: printable formula sheet.
- `flashcards.html`: flip cards with a topic filter and Got it / Again.
- `practice.html`: multiple-choice and true/false fact-checks with
  explanations and a weak-topic report. `?topic=<id>` opens one topic.
- `exam.html`: choose topics and difficulty for 3, 5, 8 or 11 randomized
  multi-part problems. Easy gives a starting hint. Hard adds a follow-up
  calculation and removes one intermediate prompt. The exam adds 10 minutes
  per question to one shared countdown. Move between problems and revise
  answers until you hand in the exam or time runs out. The results show
  scores, timing, worked solutions and links to the relevant guide topics.
  Charge problems put point charges on 2D shapes (equilateral, isosceles and
  right triangles, rectangles, squares, 60° parallelograms, regular hexagons)
  and Gauss problems include coaxial cables, parallel sheets and conducting
  shells as well as the charged sphere.
- `election.html` + `js/election.js`: Field Election game. The 11 districts
  are the 11 topics; questions move the polls; you need 51 of 100 EV.
- `js/field-bg.js`: charge sandbox behind every study page (loaded by
  `js/site.js`; add `data-nobg` to `<body>` to turn it off). Click bare page
  background: left = electron, right = proton, shift = free (moving) charge;
  shift-click a charge to release or pin it; ctrl/⌘-click removes it. Coulomb forces with a softened
  core; proton mass scaled to 30 m_e so it visibly moves. Draws E field lines, dashed
  equipotentials (V toggle), E arrows,
  force vectors split into F_E = qE,
  F_B = qv × B and the net F (one scale per charge), velocity (v), the B field of moving charges
  (⊙/⊗), and an optional uniform B₀ that adds the q v × B force.
- `sims.html`: list of the interactive simulators (`charges.html`, `gauss.html`, `flux.html`, `faraday.html`,
  `self-inductance.html`, `mutual-inductance.html`,
  `inductors-vs-capacitors.html`, `kirchhoff.html`).
- `charges.html` + `js/charges.js`: point charges. One to three source charges and a test
  charge q₀ on a 1 cm grid (drag them; tap the grid to move q₀). Shows E at q₀ (each source's
  field dashed, the net E solid), F_e = q₀E, V, U = q₀V and, with two or more charges, the
  energy of the whole arrangement, each as a worked step (r, each Eᵢ, components, net E, F_e,
  V, U). Pick a shape or use New problem for a random line, right triangle, equilateral
  triangle, square (P at a corner or at the center), or rectangle. Dragging a charge lets
  you make your own arrangement on the grid. The eye button hides the steps.
  `node tests/charges.test.js` checks Coulomb's law, superposition and random problems.
- `gauss.html` + `js/gauss.js`: Gaussian surfaces. Pick a shape (point, sphere, line,
  cylinder, plane) and, for sphere, cylinder and plane, insulator or conductor (charge through the
  volume vs. on the surface with E = 0 inside; the E(r) chart dashes the other material), drag the surface
  or the slider, and the rail shows each setup step: symmetry, surface, flux, Q_enc,
  Gauss's law and E. New problem picks a random shape, material and numbers. The eye button hides the steps; tap one to reveal it.
  The Quiz button (or `gauss.html?quiz=1`) turns it into a word problem worked one multiple-choice
  step at a time: symmetry, surface, flux, Q_enc, direction of E, the E formula, its value and which
  |E| graph is right. The surface, field arrows and numbers stay hidden until their step is answered.
  In quiz mode, **Hard** (or `?hard=1`) asks about spheres and a cylinder whose charge density changes
  with r (ρ₀r/R, ρ₀(1 − r/R), A/r), with an extra step to set up and evaluate the Q_enc integral.
  `node tests/gauss.test.js` checks the fields against the textbook formulas and every quiz step.
- `flux.html` + `js/flux.js`: electric (E) or magnetic (B) flux. A flat rectangle or disk tilts in a
  uniform field (slider sets φ, the angle between the field and the area vector) and shows Φ = FA cos φ,
  the area the field sees (A cos φ) and Φ against φ. A closed cube shows the flux through each face: in a
  uniform field it sums to 0; with a charge inside the net is q/ε₀ wherever the charge sits (each face from
  its solid angle); with a bar magnet inside the faces don't cancel one by one but the net is 0. The Quiz
  button (or `flux.html?quiz=1`) works a word problem one multiple-choice step at a time, like the Gauss
  quiz; flat-surface problems give the angle from the normal or from the plane, the classic trap.
  `node tests/flux.test.js` checks the values, both of Gauss's laws and every quiz step.
- `faraday.html` + `js/faraday.js`: a primary loop with a battery and switch, and a secondary loop
  beside, inside or around it. The quiz walks Lenz's law one direction at a time: the primary current,
  the primary's field in the secondary (and whether it grows or shrinks), the induced field, then the
  induced current. `node tests/faraday.test.js` checks every layout, battery and switch combination.
- `kirchhoff.html` + `js/kirchhoff.js`: random DC circuits (single loop, two loops,
  series–parallel, four parallel branches, three-loop ladder, Wheatstone bridge, sometimes
  balanced), optionally with a capacitor at steady state. "Find" picks currents only or a
  random mix of unknowns (currents, resistors, EMFs, charges); a mix is used only if its
  equations solve uniquely and stay well conditioned. Show loops draws every loop as a
  faded trace and lists the junction and loop equations (tap a junction or loop to
  highlight it); Show answer puts the answers on the diagram and checks every loop.
  `node tests/kirchhoff.test.js` builds thousands of random circuits and checks that each
  one is solvable and obeys both rules.

Each simulator has a **Quiz** button and supports opening directly with
`?quiz=1`. Quiz mode presents a word problem, reveals the corresponding
diagram details or readouts after each answer, and offers a fresh problem at
the end. In every simulator except Gauss and Flux (which have their own quiz),
answers collect in a running answer sheet, and while the quiz has focus A–D (or
1–4) pick an option and Enter moves on. In Point charges, each answer shows its
worked line. Use the shape dimensions and diagram to find distances. The quiz
asks for directions as well as magnitudes, with compass choices for the first
source's field, the net field and the force on q₀.

## Editing content

The guide, formula sheet, flashcards, Practice and Election share the content
in `js/data.js`. Mock Exam uses the same topic list and draws its randomized
problems from `js/exam-problems.js`. Add each new Practice question to a
topic's `questions` (multiple choice, `a` = index of the right option) or
`claims` (true/false) and it appears in Practice and in the election.

Edit the supplemental videos, practice problems, and review notes directly in
`youtube.html`.

Each worked example's `steps` is a list of `[math, why]` pairs: the math line
and a short muted caption under it. The sketch beside each example lives in
`js/example-figs.js`, keyed by topic id; it is an SVG string drawn with theme
colors only. A topic with no sketch shows the steps full width.

## Caching

GitHub Pages lets browsers cache files for 10 minutes, so every page loads
`js/*.js` and `css/site.css` with a `?v=N` tag. Bump N on every page (and the
`field-bg.js` loader in `js/site.js`) when a shared script or the CSS changes.

## Style

`css/site.css` holds the tokens: light is engineering paper and dark is a
chalkboard. Red (`--accent`) means + and blue (`--structure`) means −.
Fonts are Fraunces, Source Serif 4, DM Mono and STIX Two Text for formulas
(`P2u.math` in `js/site.js` italicizes variables; wrap units and words in
`<span class="u">`). `js/site.js` builds the shared
header and theme toggle for the study pages; the simulator pages keep their own
header and `js/theme.js`.
