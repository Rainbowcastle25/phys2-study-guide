const assert = require('node:assert/strict');
const quiz = require('../js/sim-quiz');
const charges = require('../js/charges');

const source = { x: -3, y: -4, q: -2 };
const setup = { sources: [source], P: { x: 0, y: 0 }, q0: 2 };
const example = charges.quizProblem(setup, quiz);
assert.match(example.story, /q = −2 μC sits 3 cm left of and 4 cm below P/);
assert.equal(example.steps[0].answer, '5 cm');
assert.equal(example.steps[1].answer, '233°');   // toward q, down and to the left
assert.deepEqual(example.steps.map(step => step.label),
  ['Distance', 'Direction', 'Field', 'Force', 'Force direction', 'Potential', 'Energy']);
assert.equal(example.steps.find(step => step.label === 'Force direction').answer, '233°');

// the screenshot problem: the net field and the force on a negative test charge
const pair = charges.quizProblem({ sources: [{ x: 2, y: 2, q: 2 }, { x: 0, y: -4, q: -3 }], P: { x: 0, y: 0 }, q0: -3 }, quiz);
const answer = label => pair.steps.find(step => step.label === label).answer;
assert.equal(answer('Direction'), '225°');
assert.equal(answer('Net direction'), '244°');
assert.equal(answer('Force'), '109 N');
assert.equal(answer('Force direction'), '64°');
assert.deepEqual(pair.steps.find(step => step.label === 'Net direction').options, ['64°', '116°', '244°', '296°']);
assert.match(pair.story, /q₂ = −3 μC sits 4 cm below P/);

const canceled = charges.quizProblem({
  sources: [{ x: 3, y: 4, q: -5 }, { x: 3, y: 0, q: 3 }],
  P: { x: 0, y: 0 },
  q0: 2,
}, quiz);
assert.equal(canceled.steps.find(step => step.label === 'Potential').answer, '0 V');
assert.equal(canceled.steps.find(step => step.label === 'Energy').answer, '0 J');

let seed = 51;
const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
for (let i = 0; i < 400; i++) {
  const setup = charges.problem(rand);
  const { steps } = charges.quizProblem(setup, quiz);
  const result = charges.solve(setup.sources, setup.P, setup.q0);
  assert.equal(steps[0].answer, `${charges.fmt(result.parts[0].d)} cm`);
  assert.equal(steps.some(step => step.label === 'Net field'), setup.sources.length > 1);
  const thetaF = Math.round(charges.angle(result.Fx, result.Fy)) % 360;
  const forceDir = steps.find(step => step.label === 'Force direction');
  if (result.E) assert.equal(forceDir.answer, `${thetaF}°`);
  else assert.equal(forceDir, undefined);
  for (const step of steps) {
    assert.equal(new Set(step.options).size, 4);
    assert.ok(step.work && step.symbol);
    if (step.dial) assert.ok(step.options.every(option => /^\d+°$/.test(option)));
    assert.ok(step.options.includes(step.answer));
    assert.ok(step.options.every(option => !option.includes('<sup>')));
  }
}

// angles round and wrap the same way everywhere: 359.6° is keyed as 0°
const wrap = quiz.angleQuestion('Direction', 'Which way?', 359.6, [179.6, 180.4, 0.4], 'why');
assert.equal(wrap.answer, '0°');
assert.equal(new Set(wrap.options).size, 4);
