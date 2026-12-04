// Faraday's coils quiz: a Lenz's-law problem walked through in four direction steps.
(function () {
  'use strict';

  // Sign conventions match faraday.html: +1 = into the page / clockwise.
  // GAIN: how the secondary's net flux from B_p relates to B_p at the primary's center.
  const GAIN = { side: -1, secIn: +1, priIn: +1 };
  const WORD = s => s > 0 ? 'Into the page' : 'Out of the page';
  const DIR = s => s > 0 ? 'Clockwise' : 'Counterclockwise';

  const STORY = {
    side: 'A secondary loop sits beside the primary loop.',
    secIn: 'A small secondary loop sits inside the primary loop.',
    priIn: 'A large secondary loop surrounds the primary loop.',
  };
  const WHERE = {
    side: s => `The secondary is outside the primary, where the field lines loop back. There the field points the opposite way: ${WORD(s).toLowerCase()}.`,
    secIn: s => `The secondary is inside the primary, so it sees the same field as the primary's center: ${WORD(s).toLowerCase()}.`,
    priIn: s => `The secondary's area includes the strong field inside the primary and a weaker return field around it. The strong part wins, so the net field is ${WORD(s).toLowerCase()}.`,
  };

  // layout: key of GAIN; d: primary current (+1 cw); opening: true = switch opens after a long time closed.
  function quizProblem({ layout, d, opening }, quiz) {
    const center = d;                    // B_p at the primary's center (RHR)
    const flux = GAIN[layout] * d;       // B_p direction through the secondary
    const induced = opening ? flux : -flux;
    const trend = opening ? 'decreasing' : 'increasing';
    const fluxAnswer = `${WORD(flux)}, ${trend}`;
    const combos = [1, -1].flatMap(s => ['increasing', 'decreasing'].map(t => `${WORD(s)}, ${t}`));
    return {
      story: `${STORY[layout]} The long plate of the battery is its + terminal. ${opening
        ? 'The switch S has been closed for a long time and is now opened.'
        : 'The switch S has been open for a long time and is now closed.'} The diagram shows the circuit just before the switch moves.`,
      steps: [
        quiz.question('Primary current', 'While there is current in the primary, which way does it point around the loop?',
          DIR(d), [DIR(-d)],
          `Outside the battery, current points away from the + terminal. The + plate is on the ${d > 0 ? 'top' : 'bottom'}, so the current points ${d > 0 ? 'up' : 'down'} the left side: ${DIR(d).toLowerCase()}.`,
          'primary'),
        quiz.question('Primary field', `Just after the switch ${opening ? 'opens' : 'closes'}, which way is the primary's net flux through the secondary, and is it increasing or decreasing?`,
          fluxAnswer, combos.filter(c => c !== fluxAnswer),
          `Curl your right-hand fingers ${DIR(d).toLowerCase()}: your thumb points ${WORD(center).toLowerCase()} inside the primary. ${WHERE[layout](flux)} The current is ${opening ? 'dying away' : 'growing'}, so this flux is ${trend}.`,
          'flux'),
        quiz.question('Induced field', 'Which way does the secondary’s induced field point?',
          WORD(induced), [WORD(-induced), 'No induced field'],
          opening
            ? `The flux ${WORD(flux).toLowerCase()} is shrinking. The secondary fights the loss, so its induced field points the same way: ${WORD(induced).toLowerCase()}.`
            : `The flux ${WORD(flux).toLowerCase()} is growing. The secondary fights the gain, so its induced field points the opposite way: ${WORD(induced).toLowerCase()}.`,
          'induced'),
        quiz.question('Induced current', 'Which way does the induced current point around the secondary?',
          DIR(induced), [DIR(-induced), 'No induced current'],
          `Point your right thumb ${WORD(induced).toLowerCase()}. Your fingers curl ${DIR(induced).toLowerCase()}. The current lasts only while the primary current is changing.`,
          'current'),
      ],
    };
  }

  const api = { GAIN, quizProblem };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.FaradayQuiz = api;
})();
