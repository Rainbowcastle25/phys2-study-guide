const assert = require('node:assert/strict');
const test = require('node:test');
const { build, isCorrect, formatTime, questionTime } = require('../js/exam-problems.js');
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

test('numeric grading accepts the endpoints of the 2% tolerance and rejects malformed values', () => {
  assert.ok(isCorrect({ answer: 1 }, '1.02'));
  assert.ok(isCorrect({ answer: 1 }, '.98'));
  assert.ok(isCorrect({ answer: -0.0003 }, ' −3e−4 '));
  assert.ok(!isCorrect({ answer: 1 }, '1.021'));
  for (const invalid of ['', ' ', 'Infinity', '1e', '0x1', '1 N', '1,0']) {
    assert.ok(!isCorrect({ answer: 1 }, invalid), invalid);
  }
});

test('countdown labels show the whole ten minutes and clamp at zero', () => {
  assert.equal(formatTime(questionTime), '10:00');
  assert.equal(formatTime(questionTime - 1000), '9:59');
  assert.equal(formatTime(1), '0:01');
  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(-1000), '0:00');
});
