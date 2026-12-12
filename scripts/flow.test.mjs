import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slots, slotX, nextMode } from '../src/utils/flow.ts';

test('slots in a lane are evenly spaced', () => {
  const s = slots(8, 4, 1000);
  assert.equal(s.length, 8);
  for (const lane of [0, 1, 2, 3]) {
    const [a, b] = s.filter((x) => x.lane === lane).map((x) => x.offset);
    assert.equal(Math.abs(a - b), 500);
  }
});

test('slotX wraps to the start', () => {
  assert.equal(slotX(0, 100, 0, 1000, -160), -160);
  assert.equal(slotX(0, 100, 5, 1000, -160), 340);
  assert.equal(slotX(0, 100, 10, 1000, -160), -160);
});

const at = (o) => ({ x: 0, prevX: 0, ownX: 0, line: 500, width: 1000, limit: true, cleared: false, ...o });

test('a limit entry is held at the line, once cleared it passes', () => {
  assert.equal(nextMode('lane', at({ prevX: 485, x: 495 })), 'lane');
  assert.equal(nextMode('lane', at({ prevX: 495, x: 505 })), 'held');
  assert.equal(nextMode('lane', at({ prevX: 495, x: 505, cleared: true })), 'lane');
  assert.equal(nextMode('lane', at({ prevX: 495, x: 505, limit: false })), 'lane');
});

test('a limit entry carried past the line by a resize is still held', () => {
  assert.equal(nextMode('lane', at({ prevX: 700, x: 705 })), 'held');
});

test('held stays; leaving ends off-screen; away ends on wrap', () => {
  assert.equal(nextMode('held', at({ x: 900 })), 'held');
  assert.equal(nextMode('leaving', at({ ownX: 900 })), 'leaving');
  assert.equal(nextMode('leaving', at({ ownX: 1001 })), 'away');
  assert.equal(nextMode('away', at({ prevX: 900, x: 910 })), 'away');
  assert.equal(nextMode('away', at({ prevX: 990, x: -160 })), 'lane');
});

test('a re-checked sheet goes back to the line, then waits out of sight for its next turn', () => {
  assert.equal(nextMode('back', at({ ownX: 560 })), 'back');
  assert.equal(nextMode('back', at({ ownX: 500 })), 'away');
});
