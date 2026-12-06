import { h, onTap } from '../lib/dom.js';
import { keepTail } from '../lib/format.js';
import { go } from '../router.js';
import { REDUCED } from '../lib/motion.js';
import { storeRect } from '../lib/from-rect.js';
import { RNB_SECTIONS, PLAYLISTS } from '../data.js';
import { backButton } from '../components/back-button.js';

export const name = 'genre';

export function render([genre]) {
  if (genre !== 'rnb') return null;
  return h('section', { class: 'screen screen-genre', dataset: { screen: 'genre' } },
    h('header', { class: 'topbar genre-topbar' }, backButton()),
    RNB_SECTIONS.map(section => h('section', { class: 'genre-section' },
      h('h2', { class: 'genre-section-title' }, section.title),
      h('ul', { class: 'carousel' }, section.playlists.map(id => {
        const pl = PLAYLISTS[id];
        const card = h('button', { type: 'button', class: 'pl-card', dataset: { id }, 'aria-label': `${pl.title}: ${pl.caption}` },
          h('span', { class: 'pl-card-cover' }, h('img', { src: pl.cover, alt: '', loading: 'lazy' })),
          h('span', { class: 'pl-card-caption' }, keepTail(pl.caption)));
        onTap(card, () => { storeRect(card.querySelector('.pl-card-cover')); go(`playlist/${id}`); }, { flash: false });
        return h('li', {}, card);
      })),
    )),
  );
}

export function enter(el) {
  if (REDUCED || !window.gsap) return;
  gsap.timeline()
    .from(el.querySelectorAll('.genre-section-title'), { x: -16, opacity: 0, duration: .45, stagger: .12, ease: 'power3.out' })
    .from(el.querySelectorAll('.pl-card'), { y: 30, opacity: 0, rotate: 2, duration: .6, stagger: .07, ease: 'expo.out' }, '-=.45');
}
