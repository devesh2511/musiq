import { h, onTap } from '../lib/dom.js';
import { keepTail } from '../lib/format.js';
import { go } from '../router.js';
import { REDUCED } from '../lib/motion.js';
import { takeRect, growFrom } from '../lib/from-rect.js';
import * as np from '../lib/now-playing.js';
import { PLAYLISTS, getSong } from '../data.js';
import { songRow } from '../components/song-row.js';
import { backButton } from '../components/back-button.js';
import * as icons from '../components/icons.js';

export const name = 'playlist';

export function render([id]) {
  const pl = PLAYLISTS[id];
  if (!pl) return null;
  const cover = h('button', { type: 'button', class: 'pl-header-cover', 'aria-label': pl.headerSong ? `Play ${getSong(pl.headerSong).title}` : `Play ${pl.title}` },
    h('img', { src: pl.cover, alt: '' }),
    h('span', { class: 'play-badge', 'aria-hidden': 'true', html: icons.play }));
  onTap(cover, () => {
    const first = pl.headerSong || pl.tracks[0];
    const queue = pl.headerSong ? [pl.headerSong, ...pl.tracks] : pl.tracks;
    np.setQueue(queue, 0);
    np.play();
    go(`player/${first}`);
  }, { flash: false });

  return h('section', { class: 'screen screen-playlist', dataset: { screen: 'playlist' } },
    h('header', { class: 'topbar pl-topbar' }, backButton(), h('h1', { class: 'pl-title' }, pl.title)),
    cover,
    h('p', { class: 'pl-caption' }, keepTail(pl.caption)),
    h('ul', { class: 'song-list pl-tracks' }, pl.tracks.map(t => songRow(getSong(t), { queue: pl.tracks }))),
  );
}

export function enter(el) {
  const rect = takeRect();
  if (REDUCED || !window.gsap) return;
  growFrom(el.querySelector('.pl-header-cover'), rect) ||
    gsap.from(el.querySelector('.pl-header-cover'), { scale: .9, opacity: 0, duration: .5, ease: 'back.out(1.6)' });
  gsap.from(el.querySelectorAll('.pl-caption, .song-row'), { y: 12, opacity: 0, duration: .4, stagger: .05, delay: .2, ease: 'power2.out' });
}
