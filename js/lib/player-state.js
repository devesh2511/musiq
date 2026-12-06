// Pure playback state: queue, transport and a clock. No DOM, no audio.
export { formatTime } from './format.js';

export function lyricIndexAt(elapsedSec, lineCount, secondsPerLine = 4) {
  if (!lineCount) return 0;
  return Math.floor(Math.max(0, elapsedSec) / secondsPerLine) % lineCount;
}

export function createPlayer({ now = () => performance.now() } = {}) {
  let queue = [];
  let index = -1;
  let playing = false;
  let base = 0;        // seconds accumulated before the current play stretch
  let startedAt = 0;   // ms timestamp when the current play stretch began
  let held = false;    // a finger is holding the record: the clock stands still
  const subs = new Set();
  const emit = () => subs.forEach(fn => fn());

  const elapsed = () => base + (playing && !held ? (now() - startedAt) / 1000 : 0);
  const current = () => (index >= 0 ? queue[index] : null);

  function moveTo(i) {
    if (!queue.length) return null;
    index = ((i % queue.length) + queue.length) % queue.length;
    base = 0; held = false;
    startedAt = now();
    emit();
    return current();
  }

  return {
    setQueue(ids, i = 0) {
      queue = [...ids];
      index = queue.length ? Math.min(Math.max(0, i), queue.length - 1) : -1;
      base = 0; startedAt = now(); held = false;
      emit();
    },
    current,
    queue: () => [...queue],
    next: () => moveTo(index + 1),
    prev: () => moveTo(index - 1),
    play() {
      if (playing || current() === null) return;
      playing = true; startedAt = now(); emit();
    },
    pause() {
      if (!playing) return;
      base = elapsed(); playing = false; emit();
    },
    toggle() { playing ? this.pause() : this.play(); },
    isPlaying: () => playing,
    elapsed,
    seek(sec) { base = Math.max(0, sec); startedAt = now(); emit(); },
    // Pin the clock while the record is held; seek() still moves it.
    hold() { if (!held) { base = elapsed(); held = true; } },
    release() { if (held) { held = false; startedAt = now(); } },
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
  };
}
