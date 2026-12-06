import { h } from '../lib/dom.js';
import { comingSoon } from '../lib/toast.js';
import { REDUCED } from '../lib/motion.js';
import { takeRect } from '../lib/from-rect.js';
import { ARTISTS } from '../data.js';
import { backButton } from '../components/back-button.js';

export const name = 'artist-card';

export function render([id]) {
  const a = ARTISTS[id];
  if (id !== 'bhandrankar' || !a) return null;
  const card = h('button', { type: 'button', class: 'artist-card', 'aria-label': `${a.name}. ${a.tagline}` },
    h('span', { class: 'serif-name' }, a.name),
    h('img', { class: 'card-photo', src: a.photo, alt: '' }),
    h('span', { class: 'card-tagline' }, a.tagline));
  card.addEventListener('click', () => comingSoon('Full profile'));
  return h('section', { class: 'screen screen-artist-card', dataset: { screen: 'artist-card' } },
    h('header', { class: 'topbar' }, backButton()),
    h('div', { class: 'card-stage' }, card),
  );
}

export function enter(el) {
  const card = el.querySelector('.artist-card');
  const rect = takeRect();
  if (REDUCED || !window.gsap) return;
  const to = card.getBoundingClientRect();
  const from = rect
    ? { x: rect.x + rect.w / 2 - (to.left + to.width / 2), y: rect.y + rect.h / 2 - (to.top + to.height / 2), scale: .08 }
    : { y: 60, scale: .85 };
  gsap.fromTo(card, { ...from, rotationX: 55, rotationY: -20, opacity: 0, transformPerspective: 900 },
    { x: 0, y: 0, scale: 1, rotationX: 0, rotationY: 0, opacity: 1, duration: .9, ease: 'expo.out' });

  // Gentle tilt that follows the finger/mouse.
  const stage = el.querySelector('.card-stage');
  const tilt = e => {
    const b = stage.getBoundingClientRect();
    const px = (e.clientX - b.left) / b.width - .5;
    const py = (e.clientY - b.top) / b.height - .5;
    gsap.to(card, { rotationY: px * 16, rotationX: -py * 16, transformPerspective: 900, duration: .5, ease: 'power2.out' });
  };
  const reset = () => gsap.to(card, { rotationY: 0, rotationX: 0, duration: .8, ease: 'elastic.out(1, .5)' });
  stage.addEventListener('pointermove', tilt);
  stage.addEventListener('pointerleave', reset);
  stage.addEventListener('pointerup', reset);
}
