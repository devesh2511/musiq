import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SLICE_DEG, sliceCenter, indexUnderPointer, rotationFor, flickTurns } from '../../js/lib/wheel-math.js';

test('slice geometry', () => {
  assert.equal(SLICE_DEG, 45);
  assert.equal(sliceCenter(0), 22.5);
  assert.equal(sliceCenter(1), 67.5);
});

test('indexUnderPointer is boundary-safe', () => {
  assert.equal(indexUnderPointer(-22.5), 0);
  assert.equal(indexUnderPointer(22.5), 7);
  assert.equal(indexUnderPointer(-67.5), 1);
  assert.equal(indexUnderPointer(-67.5 - 360 * 3), 1);
});

test('rotationFor lands target centre under pointer', () => {
  for (let i = 0; i < 8; i++) {
    for (const from of [0, 123, -400, 1000.7]) {
      const r = rotationFor(i, from, 3);
      assert.equal(indexUnderPointer(r), i, `i=${i} from=${from}`);
      const centreOffset = (((sliceCenter(i) + r) % 360) + 360) % 360;
      assert.ok(Math.abs(centreOffset) < 1e-9 || Math.abs(centreOffset - 360) < 1e-9, `centred i=${i}`);
    }
  }
});

test('rotationFor respects minimum turns', () => {
  const r = rotationFor(1, 123, 4);
  assert.ok(r >= 123 + 1440 && r < 123 + 1440 + 360, String(r));
  assert.ok(rotationFor(1, 123) >= 123);
});

test('flickTurns clamps', () => {
  assert.equal(flickTurns(0), 2);
  assert.equal(flickTurns(1e6), 6);
  assert.ok(flickTurns(1500) >= 2 && flickTurns(1500) <= 6);
});
