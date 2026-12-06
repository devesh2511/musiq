import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPlayer, formatTime, lyricIndexAt } from '../../js/lib/player-state.js';

function fake() {
  let t = 0;
  return { now: () => t, set: ms => { t = ms; } };
}

test('elapsed advances only while playing', () => {
  const c = fake(); const p = createPlayer({ now: c.now });
  p.setQueue(['a'], 0);
  p.play(); c.set(3000);
  assert.equal(p.elapsed(), 3);
  p.pause(); c.set(9000);
  assert.equal(p.elapsed(), 3);
  p.play(); c.set(10000);
  assert.equal(p.elapsed(), 4);
});

test('next/prev wrap around queue', () => {
  const p = createPlayer({ now: () => 0 });
  p.setQueue(['a', 'b', 'c'], 2);
  assert.equal(p.next(), 'a');
  assert.equal(p.current(), 'a');
  assert.equal(p.prev(), 'c');
});

test('changing song resets elapsed', () => {
  const c = fake(); const p = createPlayer({ now: c.now });
  p.setQueue(['a', 'b'], 0); p.play(); c.set(5000);
  p.next();
  assert.equal(p.elapsed(), 0);
  assert.equal(p.isPlaying(), true);
});

test('seek sets elapsed', () => {
  const c = fake(); const p = createPlayer({ now: c.now });
  p.setQueue(['a'], 0); p.seek(42);
  assert.equal(p.elapsed(), 42);
  p.play(); c.set(1000);
  assert.equal(p.elapsed(), 43);
});

test('formatTime', () => {
  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(95), '1:35');
  assert.equal(formatTime(302), '5:02');
});

test('lyricIndexAt cycles', () => {
  assert.equal(lyricIndexAt(0, 6), 0);
  assert.equal(lyricIndexAt(4.1, 6), 1);
  assert.equal(lyricIndexAt(24, 6), 0);
});

test('subscribe fires on play, pause, setQueue; unsubscribe stops it', () => {
  const p = createPlayer({ now: () => 0 });
  let n = 0;
  const off = p.subscribe(() => n++);
  p.setQueue(['a'], 0); p.play(); p.pause();
  assert.equal(n, 3);
  off(); p.play();
  assert.equal(n, 3);
});

test('empty queue is safe', () => {
  const p = createPlayer({ now: () => 0 });
  assert.equal(p.current(), null);
  assert.equal(p.next(), null);
  p.play();
  assert.equal(p.isPlaying(), false);
});

test('hold pins the clock while a finger holds the record', () => {
  const c = fake(); const p = createPlayer({ now: c.now });
  p.setQueue(['a', 'b'], 0);
  p.play(); c.set(1000);
  p.hold();
  c.set(3000);
  assert.equal(p.elapsed(), 1);
  p.seek(10); c.set(3500);
  assert.equal(p.elapsed(), 10);
  p.release(); c.set(4500);
  assert.equal(p.elapsed(), 11);
});

test('changing song clears a hold', () => {
  const c = fake(); const p = createPlayer({ now: c.now });
  p.setQueue(['a', 'b'], 0);
  p.play(); p.hold();
  p.next(); c.set(2000);
  assert.equal(p.elapsed(), 2);
});
