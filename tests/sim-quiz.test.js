const assert = require('node:assert/strict');
const quiz = require('../js/sim-quiz');
const charges = require('../js/charges');

const source = { x: -3, y: -4, q: -2 };
const setup = { sources: [source], P: { x: 0, y: 0 }, q0: 2 };
const example = charges.quizProblem(setup, quiz);
assert.match(example.story, /3 cm right and 4 cm up/);
assert.equal(example.steps[0].answer, '5 cm');
assert.equal(example.steps[1].answer, 'Toward the source');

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
  assert.equal(steps.some(step => step.label === 'Superposition'), setup.sources.length > 1);
  for (const step of steps) {
    assert.equal(new Set(step.options).size, 4);
    assert.ok(step.options.includes(step.answer));
    assert.ok(step.options.every(option => !option.includes('<sup>')));
  }
}
