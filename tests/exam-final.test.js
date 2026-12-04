const assert = require('node:assert/strict');
const test = require('node:test');
const { build, duration } = require('../js/exam-final.js');
const { isCorrect: gradeNumber } = require('../js/exam-problems.js');
const { isCorrect: gradeProof } = require('../js/exam-proofs.js');
global.window = {};
require('../js/data.js');

const electrostatic = `
E = -gradV
curlEx = Vyz - Vzy
curlEy = -(Vxz - Vzx)
curlEz = -Vyx + Vxy
Vyz = Vzy
Vxz = Vzx
Vxy = Vyx
lineE = surfaceCurlE = 0
`;
const faraday = `
lineE = -dFluxBdt
surfaceCurlE = lineE
dFluxBdt = surfaceDtB
The surface can shrink around any point with any normal.
−∂B/∂t = ∇×E
`;
const circuits = `
RC:
Vs - R*dq/dt - q(t)/C = 0
τ = RC
Qmax = C*Vs
ln(abs((q(t) - Qmax)/(q0 - Qmax))) = -t/tau
q(t) = C*Vs + (q(0) - C*Vs)*exp(-t/τ)
i(t) = dq/dt
VC = q(t)/C
VR = R*i(t)
qCharge(t) = Qmax*(1-exp(-t/tau))
qDecay(t) = q0*exp(-t/tau)
RL:
di/dt = (Vs - R*i(t))/L
τ = L/R
Imax = Vs/R
di/dt = (Imax - i0)/tau*exp(-t/tau)
i(t) = Vs/R + (i(0) - Vs/R)*e^(-t/τ)
phi = L*i(t)/N
ℰ = -L*di/dt
VR = R*i(t)
VL = L*di/dt
iRise = Imax*(1-exp(-t/tau))
iDecay = i0*exp(-t/tau)
`;

test('the final practice set has its own 165-minute clock and 10 original problems followed by three proofs', () => {
  const items = build(window.P2.topics);
  assert.equal(duration / (60 * 1000), 165);
  assert.equal(items.length, 13);
  assert.equal(new Set(items.map(item => item.title)).size, 13);
  assert.ok(items.every(item => item.topic));
  assert.deepEqual(items.slice(10).map(item => item.proof), ['electrostatic', 'faraday', 'circuits']);
  assert.ok(items.slice(10).every(item => item.parts.length === 0 && item.prompt.includes('<math')));
  assert.equal(items.slice(0, 10).flatMap(item => item.parts).length, 38);
  for (const { parts } of items.slice(0, 10)) {
    for (const part of parts) {
      assert.ok(gradeNumber(part, String(part.answer)), part.label);
      assert.ok(!gradeNumber(part, ''), part.label);
      assert.ok(part.solution, part.label);
    }
  }
});

test('the sphere, Kirchhoff circuit, and switched RC circuit use their stated physics and signs', () => {
  const [, sphere, circuit, rc] = build(window.P2.topics);
  assert.ok(gradeNumber(sphere.parts[0], '1.36'));
  assert.ok(gradeNumber(sphere.parts[1], '21.7'));
  assert.ok(gradeNumber(sphere.parts[2], '3.39'));
  assert.ok(gradeNumber(sphere.parts[3], '3.39'));
  const [i1, i2, i3, v, p1, p2, p3] = circuit.parts.map(part => part.answer);
  assert.ok(Math.abs(i1 - i2 - i3) < 1e-12);
  assert.ok(Math.abs(12 - 4 * i1 - v) < 1e-12);
  assert.ok(Math.abs(v - 3 * i3 - 6) < 1e-12);
  assert.ok(Math.abs(p1 + p2 + p3 - (12 * i1 - 6 * i3)) < 1e-12);
  assert.ok(gradeNumber(rc.parts[0], '1.60'));
  assert.ok(gradeNumber(rc.parts[1], '10.4'));
  assert.ok(gradeNumber(rc.parts[2], '1.38'));
  assert.ok(gradeNumber(rc.parts[3], '.988'));
});

test('proof grading checks the derivation equations and rejects restating the proof targets', () => {
  assert.ok(gradeProof('electrostatic', electrostatic));
  assert.ok(gradeProof('faraday', faraday));
  assert.ok(gradeProof('faraday', 'lineE = -dFluxBdt = -surfaceDtB = surfaceCurlE\ncurlE = -dtB'));
  assert.ok(!gradeProof('faraday', 'lineE = -dFluxBdt = -surfaceDtB = surfaceCurlE = dFluxBdt\ncurlE = -dtB'));
  assert.ok(!gradeProof('faraday', faraday + '\nlineE = dFluxBdt + 0/(dFluxBdt - surfaceDtB)'));
  assert.ok(gradeProof('circuits', circuits));
  assert.ok(!gradeProof('electrostatic', 'lineE = surfaceCurlE = 0'));
  assert.ok(!gradeProof('faraday', 'curlE = -dtB'));
  assert.ok(!gradeProof('circuits', 'RC\ntau = R*C\nRL\ntau = L/R'));
  assert.ok(!gradeProof('electrostatic', electrostatic.replace('Vyz - Vzy', 'Vzy - Vyz')));
  assert.ok(!gradeProof('electrostatic', electrostatic.replace('surfaceCurlE = 0', 'surfaceCurlE')));
  assert.ok(!gradeProof('faraday', faraday.replace('-dFluxBdt', 'dFluxBdt')));
  assert.ok(!gradeProof('circuits', circuits.replace('ℰ = -L*di/dt', 'ℰ = L*di/dt')));
  assert.ok(!gradeProof('circuits', circuits.replace('Vs - R*dq/dt - q(t)/C = 0', 'dq/dt = dq/dt')));
  assert.ok(!gradeProof('circuits', circuits.replace('q(t) = C*Vs + (q(0) - C*Vs)*exp(-t/τ)', 'q(t) = q(t)')));
  assert.ok(!gradeProof('circuits', circuits.replace('Qmax = C*Vs', 'Qmax = Vs/C')));
  assert.ok(!gradeProof('circuits', circuits.replace('Imax = Vs/R', 'Imax = Vs*R')));
  assert.ok(!gradeProof('circuits', circuits.replace('iDecay = i0*exp(-t/tau)', '')));
  const integrated = 'ln(abs((q(t) - Qmax)/(q0 - Qmax))) = -t/tau';
  assert.ok(!gradeProof('circuits', circuits.replace(integrated, '')));
  assert.ok(!gradeProof('circuits', circuits.replace(integrated, 'q(t) - C*Vs = (q0 - C*Vs)*exp(-t/tau)')));
  assert.ok(!gradeProof('circuits', circuits.replace(integrated, 'q(t) - C*Vs - (q0 - C*Vs)*exp(-t/tau) = 0')));
  assert.ok(gradeProof('circuits', circuits.replace(integrated, 'tau*dq/dt = (Qmax - q0)*exp(-t/tau)')));
  assert.ok(gradeProof('circuits', circuits.replace(integrated, 'q(t)*exp(t/tau) = Qmax*(exp(t/tau)-1) + q0')));
});
