import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SECONDS_PER_TURN, angleAt, angleDelta, slideToDeg, degToSec, clampTime } from '../../js/lib/disc-math.js';

test('one turn is 30 seconds', () => {
  assert.equal(SECONDS_PER_TURN, 30);
});

test('angleAt: 0 at 12 o\'clock, clockwise positive', () => {
  assert.equal(angleAt(50, 0, 50, 50), 0);
  assert.equal(angleAt(100, 50, 50, 50), 90);
  assert.equal(angleAt(0, 50, 50, 50), -90);
});

test('angleDelta wraps across 6 o\'clock', () => {
  assert.equal(angleDelta(170, -170), 20);
  assert.equal(angleDelta(-170, 170), -20);
  assert.equal(angleDelta(10, 40), 30);
  assert.equal(angleDelta(0, 180), 180);
});

test('degToSec', () => {
  assert.equal(degToSec(360), 30);
  assert.equal(degToSec(45), 3.75);
  assert.equal(degToSec(-90), -7.5);
});

test('slideToDeg turns arc length into degrees', () => {
  assert.ok(Math.abs(slideToDeg(Math.PI * 100, 100) - 180) < 1e-9);
});

test('clampTime keeps the scrub inside the song, short of the end', () => {
  assert.equal(clampTime(-3, 120), 0);
  assert.equal(clampTime(500, 120), 119);
  assert.equal(clampTime(42.5, 120), 42.5);
  assert.equal(clampTime(5, 0), 0);
});
