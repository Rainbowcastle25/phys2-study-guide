const assert = require('node:assert/strict');
const test = require('node:test');

global.window = {};
require('../js/data.js');
require('../js/guide-derivations.js');
const { P2, P2Derivations } = window;

test('each Guide equation has its own explanation', () => {
  assert.deepEqual(Object.keys(P2Derivations).sort(), P2.topics.map(topic => topic.id).sort());
  for (const topic of P2.topics) {
    const derivations = P2Derivations[topic.id];
    const descriptions = topic.formulas.map(([, description]) => description);
    assert.deepEqual(Object.keys(derivations).sort(), descriptions.sort(), topic.id);
    for (const [description, steps] of Object.entries(derivations)) {
      assert.ok(steps.length > 0, description);
      for (const [explanation] of steps) assert.ok(explanation.trim(), description);
    }
  }
});
