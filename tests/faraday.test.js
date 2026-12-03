const assert = require('node:assert/strict');
const quiz = require('../js/sim-quiz');
const faraday = require('../js/faraday');

const answers = setup => faraday.quizProblem(setup, quiz).steps.map(step => step.answer);

// Textbook case: loop beside a cw primary sees the return field (out), switch closes, flux grows.
assert.deepEqual(answers({ layout: 'side', d: 1, opening: false }),
  ['Clockwise', 'Out of the page, increasing', 'Into the page', 'Clockwise']);
assert.deepEqual(answers({ layout: 'side', d: 1, opening: true }),
  ['Clockwise', 'Out of the page, decreasing', 'Out of the page', 'Counterclockwise']);
assert.deepEqual(answers({ layout: 'secIn', d: -1, opening: false }),
  ['Counterclockwise', 'Out of the page, increasing', 'Into the page', 'Clockwise']);
assert.deepEqual(answers({ layout: 'priIn', d: 1, opening: true }),
  ['Clockwise', 'Into the page, decreasing', 'Into the page', 'Clockwise']);

for (const layout of Object.keys(faraday.GAIN)) {
  for (const d of [1, -1]) {
    for (const opening of [false, true]) {
      const problem = faraday.quizProblem({ layout, d, opening }, quiz);
      assert.doesNotMatch(problem.story, /clockwise/i, 'story must not give away the primary current');
      assert.deepEqual(problem.steps.map(step => step.label),
        ['Primary current', 'Primary field', 'Induced field', 'Induced current']);
      // Lenz: induced current opposes the change, so flipping the battery or the switch flips it.
      const flipped = answers({ layout, d: -d, opening });
      const reversed = answers({ layout, d, opening: !opening });
      assert.notEqual(problem.steps[3].answer, flipped[3]);
      assert.notEqual(problem.steps[3].answer, reversed[3]);
      for (const step of problem.steps) {
        assert.ok(step.options.includes(step.answer));
        assert.equal(new Set(step.options).size, step.options.length);
        assert.ok(step.options.length >= 2);
      }
    }
  }
}
console.log('faraday quiz ok');
