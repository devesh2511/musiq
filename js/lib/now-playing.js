// The app-wide player: one queue + clock (player-state) wired to the beat engine.
import { createPlayer } from './player-state.js';
import { BeatEngine } from './audio.js';
import { getSong } from '../data.js';

const player = createPlayer();
const engine = new BeatEngine();
const subs = new Set();

export const setQueue = (ids, index) => player.setQueue(ids, index);
export const current = () => player.current();
export const queue = () => player.queue();
export const next = () => player.next();
export const prev = () => player.prev();
export const toggle = () => player.toggle();
export const play = () => player.play();
export const pause = () => player.pause();
export const isPlaying = () => player.isPlaying();
export const elapsed = () => player.elapsed();
export const seek = sec => player.seek(sec);
export const hold = () => player.hold();
export const release = () => player.release();
export const getEngine = () => engine;

export function onNowPlaying(fn) {
  subs.add(fn);
  return () => subs.delete(fn);
}

export function seedFromId(id = '') {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

let lastId = null;
let lastPlaying = false;

player.subscribe(() => {
  const id = player.current();
  const playing = player.isPlaying();
  if (playing && (!lastPlaying || id !== lastId)) engine.start(seedFromId(id));
  if (!playing && lastPlaying) engine.stop();
  lastId = id;
  lastPlaying = playing;
  subs.forEach(fn => fn());
});

// When a song reaches its end, move on to the next one and keep playing.
setInterval(() => {
  if (!player.isPlaying()) return;
  const song = getSong(player.current());
  if (song && player.elapsed() >= song.duration) player.next();
}, 250);
