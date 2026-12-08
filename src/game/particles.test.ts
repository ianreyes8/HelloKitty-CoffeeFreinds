import test from 'node:test';
import assert from 'node:assert/strict';
import { createRecipeBurstParticles, stepParticles } from './particles';

test('createRecipeBurstParticles spawns pastel confetti, sparkles, and hearts per variant', () => {
  const craftBurst = createRecipeBurstParticles(200, 400, 'craft', () => 0.3);
  assert.equal(craftBurst.length, 32);
  assert.ok(craftBurst.every((p) => p.maxLife > 0 && p.age === 0));

  const favBurst = createRecipeBurstParticles(150, 250, 'favorite', () => 0.2);
  assert.equal(favBurst.length, 38);
  assert.ok(favBurst.some((p) => p.shape === 'heart'));

  const deliverBurst = createRecipeBurstParticles(150, 250, 'deliver', () => 0.1);
  assert.equal(deliverBurst.length, 24);
  assert.ok(deliverBurst.some((p) => p.shape === 'sparkle'));
});

test('stepParticles advances motion with gravity and expires particles past maxLife', () => {
  const initial = createRecipeBurstParticles(100, 300, 'craft', () => 0.5);
  const afterStep = stepParticles(initial, 0.016);
  assert.equal(afterStep.length, initial.length);
  assert.notEqual(afterStep[0].y, initial[0].y);
  assert.ok(afterStep[0].age > 0);

  let current = initial;
  for (let i = 0; i < 40; i++) {
    current = stepParticles(current, 0.05);
  }
  assert.equal(current.length, 0);
});
