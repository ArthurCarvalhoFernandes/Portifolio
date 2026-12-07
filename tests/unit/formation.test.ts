import test from 'node:test';
import assert from 'node:assert/strict';
import { FORMATION_DURATION, FORMATION_STAGGER, formationRemaining } from '../../src/experience/core/formation.ts';

test('formation starts dispersed and ends assembled for all modules', () => {
  for (let i = 0; i < 24; i++) {
    assert.equal(formationRemaining(0, i, 24), 1);
    assert.ok(Math.abs(formationRemaining(FORMATION_DURATION, i, 24)) < 1e-12);
  }
});

test('formation staggers the modules', () => {
  assert.ok(formationRemaining(FORMATION_STAGGER / 2, 0, 24) < 1);
  assert.equal(formationRemaining(FORMATION_STAGGER / 2, 23, 24), 1);
  assert.ok(formationRemaining(0.8, 0, 24) < formationRemaining(0.8, 23, 24));
});

test('formation is bounded and monotonic without overshoot', () => {
  for (let i = 0; i < 24; i++) {
    let previous = 1;
    for (let n = 0; n <= 150; n++) {
      const remaining = formationRemaining(n / 100, i, 24);
      assert.ok(remaining >= 0 && remaining <= 1);
      assert.ok(remaining <= previous + 1e-12);
      previous = remaining;
    }
  }
});
