import { h, onTap } from '../lib/dom.js';
import { go } from '../router.js';
import { toast } from '../lib/toast.js';
import { haptic } from '../lib/motion.js';
import { formatTime } from '../lib/format.js';
import { setQueue, current, onNowPlaying } from '../lib/now-playing.js';
import * as icons from './icons.js';

// Songs the listener has added; shared by song rows and the ticket player.
export const library = new Set();

export function songRow(song, { queue = [song.id] } = {}) {
  const add = h('button', {
    type: 'button', class: 'add-btn',
    'aria-pressed': String(library.has(song.id)),
    'aria-label': `Add ${song.title} to library`,
    html: library.has(song.id) ? icons.check : icons.plus,
  });
  add.addEventListener('click', ev => {
    ev.stopPropagation();
    const on = !library.has(song.id);
    on ? library.add(song.id) : library.delete(song.id);
    add.setAttribute('aria-pressed', String(on));
    add.innerHTML = on ? icons.check : icons.plus;
    add.classList.remove('pop'); void add.offsetWidth; add.classList.add('pop');
    if (on) haptic();
    toast(on ? 'Added to your library' : 'Removed from your library');
  });

  const eq = h('span', { class: 'eq', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'));
  const row = h('li', { class: 'song-row', dataset: { songId: song.id } },
    h('img', { class: 'song-cover', src: song.cover, alt: '', loading: 'lazy', width: 56, height: 56 }),
    h('button', { type: 'button', class: 'song-main', 'aria-label': `Play ${song.title} by ${song.artist}` },
      h('span', { class: 'song-text' },
        h('span', { class: 'song-title' }, song.title),
        h('span', { class: 'song-artist' }, song.artist)),
      eq,
      h('span', { class: 'song-duration' }, formatTime(song.duration))),
    add,
  );

  onTap(row.querySelector('.song-main'), () => {
    setQueue(queue, Math.max(0, queue.indexOf(song.id)));
    go(`player/${song.id}`);
  });
  // Allow tapping anywhere on the row (cover included).
  row.addEventListener('click', ev => {
    if (ev.target.closest('.add-btn, .song-main')) return;
    row.querySelector('.song-main').click();
  });

  // Show equaliser bars while this song plays; unsubscribe once the row is gone.
  let seen = false;
  const off = onNowPlaying(() => {
    if (row.isConnected) seen = true;
    else if (seen) { off(); return; }
    row.classList.toggle('is-playing', current() === song.id);
  });
  row.classList.toggle('is-playing', current() === song.id);
  return row;
}
