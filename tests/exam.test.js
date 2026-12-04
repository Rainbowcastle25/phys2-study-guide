const assert = require('node:assert/strict');
const test = require('node:test');
const { build, isCorrect, formatTime, examDuration } = require('../js/exam-problems.js');
global.window = {};
require('../js/data.js');
const { topics } = window.P2;
const ordered = items => items.slice();

test('exams cover the selected topics before repeating and vary single-topic problems', () => {
  const exam = build(topics, 11, ordered);
  assert.deepEqual(exam.map(item => item.topic), topics);

  for (const topic of topics) {
    const focused = build([topic], 11, ordered);
    assert.equal(new Set(focused.map(item => item.prompt)).size, focused.length);
    assert.notEqual(focused[0].parts[0].label, focused[1].parts[0].label);
    for (const item of focused) {
      assert.equal(item.topic, topic);
      assert.ok(item.parts.length >= 3);
      for (const part of item.parts) {
        assert.ok(Number.isFinite(part.answer), part.label);
        assert.ok(isCorrect(part, String(part.answer)), part.label);
        assert.ok(!isCorrect(part, ''), part.label);
        if (part.options) assert.ok(part.options[part.answer]);
      }
    }
  }
});

test('a coil problem grades flux, EMF, current, and Lenz’s law separately', () => {
  const induction = topics.find(topic => topic.id === 'induction');
  const original = Math.random;
  Math.random = () => 0; // 30 turns, 0.15 m, 1.5 Ω, 0.10 T to 0.45 T in 0.15 s
  try {
    const [item] = build([induction], 1, ordered);
    const [flux, emf, current, direction] = item.parts;
    assert.ok(isCorrect(flux, '7.875e-3'));
    assert.ok(isCorrect(emf, '1.575'));
    assert.ok(isCorrect(current, '1.05'));
    assert.equal(direction.options[direction.answer], 'Clockwise');
    assert.ok(!isCorrect(direction, '1'));
  } finally {
    Math.random = original;
  }
});

test('the ideal battery problem grades a series circuit and a single-resistor follow-up', () => {
  const current = topics.find(topic => topic.id === 'current');
  const original = Math.random;
  Math.random = () => 0; // 6 V, 2 Ω and 9 Ω
  try {
    const [standard] = build([current], 1, ordered, 1);
    assert.deepEqual(standard.figure, {
      kind: 'circuit', source: '6 V', components: [['R', '2 Ω'], ['R', '9 Ω']]
    });
    const [resistance, circuitCurrent, voltage, power] = standard.parts;
    assert.ok(isCorrect(resistance, '11'));
    assert.ok(isCorrect(circuitCurrent, '0.545'));
    assert.ok(isCorrect(voltage, '4.91'));
    assert.ok(isCorrect(power, '2.68'));
    const [hard] = build([current], 1, ordered, 2);
    assert.ok(isCorrect(hard.parts.at(-1), '4.00'));
  } finally {
    Math.random = original;
  }
});

test('numeric grading accepts the endpoints of the 2% tolerance and rejects malformed values', () => {
  assert.ok(isCorrect({ answer: 1 }, '1.02'));
  assert.ok(isCorrect({ answer: 1 }, '.98'));
  assert.ok(isCorrect({ answer: -0.0003 }, ' −3e−4 '));
  assert.ok(!isCorrect({ answer: 1 }, '1.021'));
  for (const invalid of ['', ' ', 'Infinity', '1e', '0x1', '1 N', '1,0']) {
    assert.ok(!isCorrect({ answer: 1 }, invalid), invalid);
  }
});

test('the shared countdown adds ten minutes per question and clamps at zero', () => {
  const budgets = [3, 5, 8, 11].map(count => formatTime(examDuration(count)));
  assert.deepEqual(budgets, ['30:00', '50:00', '80:00', '110:00']);
  assert.equal(formatTime(examDuration(3) - 12 * 60 * 1000), '18:00');
  assert.equal(formatTime(1), '0:01');
  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(-1000), '0:00');
});

test('each topic offers hints on Easy and replaces a scaffold with a harder part on Hard', () => {
  const original = Math.random;
  Math.random = () => 0;
  try {
    for (const topic of topics) {
      // Reverse the template list to cover both forms without repeating a prompt.
      for (const order of [ordered, items => items.slice().reverse()]) {
        const [easy] = build([topic], 1, order, 0);
        const [standard] = build([topic], 1, order, 1);
        const [hard] = build([topic], 1, order, 2);
        assert.ok(easy.hint);
        assert.equal(standard.hint, '');
        assert.equal(hard.hint, '');
        assert.deepEqual(easy.parts, standard.parts);
        assert.deepEqual(hard.parts.slice(0, -1), standard.parts.slice(1));
        assert.deepEqual(hard.setupStep, standard.parts[0]);
        const challenge = hard.parts.at(-1);
        assert.ok(!standard.parts.some(part => part.label === challenge.label));
        assert.ok(Number.isFinite(challenge.answer), challenge.label);
        assert.ok(isCorrect(challenge, String(challenge.answer)), challenge.label);
      }
    }
    const induction = topics.find(topic => topic.id === 'induction');
    const [item] = build([induction], 1, ordered, 2);
    assert.deepEqual(item.figure, { kind: 'coil', side: '0.15 m' });
    assert.ok(isCorrect(item.parts.at(-1), '0.496125')); // (2 × 1.575 V)² × 0.075 s ÷ 1.5 Ω
  } finally {
    Math.random = original;
  }
});

test('charge problems put the charges on a 2D shape and add x- and y-components', () => {
  const efield = topics.find(topic => topic.id === 'efield');
  const original = Math.random;
  Math.random = () => 0; // equilateral triangle, 3 cm sides, −1 μC at both base corners, P at the top
  try {
    const [item] = build([efield], 1, ordered);
    assert.equal(item.figure.kind, 'shape');
    assert.ok(new Set(item.figure.outline.map(([, y]) => y)).size > 1, 'the charges are not on one line');
    const [single, ex, ey, force] = item.parts;
    assert.ok(isCorrect(single, '9.989e6'));    // k(1 μC)/(0.03 m)²
    assert.ok(isCorrect(ex, '0'));              // the base corners' x-components cancel
    assert.ok(isCorrect(ey, '-1.7302e7'));      // −2E sin 60°, toward the negative charges
    assert.ok(isCorrect(force, '17.302'));      // a 1 μC charge at P
  } finally {
    Math.random = original;
  }
});
