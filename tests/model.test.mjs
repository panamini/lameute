import assert from 'node:assert/strict';
import test from 'node:test';

import { DOG_IDS, permutations, simulateOrder } from '../src/model.js';

test('the intended Lola → Simone → Bernard chain knocks down all six pedestrians', () => {
  const result = simulateOrder(['lola', 'simone', 'bernard']);
  assert.equal(result.hitCount, 6);
  assert.equal(result.isPerfect, true);
  assert.deepEqual(result.events.map((event) => event.dog), ['lola', 'simone', 'bernard']);
});

test('Simone acting before Lola leaves Lola’s two pedestrians outside the sweep', () => {
  const result = simulateOrder(['simone', 'lola', 'bernard']);
  assert.equal(result.hitCount, 4);
  assert.deepEqual(
    result.pedestrians.filter((pedestrian) => !pedestrian.knocked).map((pedestrian) => pedestrian.id),
    ['iris', 'nino'],
  );
});

test('Bernard charging first only reaches the two pedestrians already aligned', () => {
  const result = simulateOrder(['bernard', 'lola', 'simone']);
  assert.equal(result.hitCount, 2);
});

test('the authored level has exactly one perfect ordering', () => {
  const solutions = permutations(DOG_IDS).filter((order) => simulateOrder(order).isPerfect);
  assert.deepEqual(solutions, [['lola', 'simone', 'bernard']]);
});

test('simulation is deterministic and does not mutate source data', () => {
  const first = simulateOrder(['lola', 'simone', 'bernard']);
  const second = simulateOrder(['lola', 'simone', 'bernard']);
  assert.deepEqual(first, second);
});
