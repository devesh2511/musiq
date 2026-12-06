import { h } from '../lib/dom.js';
import { go } from '../router.js';
import { REDUCED, haptic } from '../lib/motion.js';
import { storeRect } from '../lib/from-rect.js';
import { backButton } from '../components/back-button.js';

export const name = 'map';

let assets = null;
const loadAssets = () => (assets ??= Promise.all([
  fetch('assets/map/gujarat.svg').then(r => r.text()),
  fetch('assets/map/gujarat-pins.json').then(r => r.json()),
]));

const PIN_SVG = '<svg viewBox="0 0 30 40" aria-hidden="true"><path d="M15 39C15 39 2 23.5 2 14.5a13 13 0 0 1 26 0C28 23.5 15 39 15 39z" fill="currentColor"/><circle cx="15" cy="14.5" r="5.6" fill="#D600C7"/></svg>';

export function render([state]) {
  if (state !== 'gujarat') return null;
  const mapWrap = h('div', { class: 'map-wrap' });
  const screen = h('section', { class: 'screen screen-map', dataset: { screen: 'map' } },
    h('header', { class: 'topbar' }, backButton()),
    h('h1', { class: 'map-title' }, 'Gujarat'),
    mapWrap,
    h('p', { class: 'map-hint' }, 'Tap a pin to meet an artist from there'),
  );

  screen._ready = loadAssets().then(([svgText, { viewBox, pins }]) => {
    const holder = h('div', { class: 'map-svg', html: svgText });
    mapWrap.style.aspectRatio = `${viewBox[0]} / ${viewBox[1]}`;
    mapWrap.append(holder, ...pins.map((p, i) => {
      const pin = h('button', {
        type: 'button',
        class: `pin${p.featured ? ' is-featured' : ''}`,
        style: { left: `${p.x}%`, top: `${p.y}%`, '--i': i },
        'aria-label': `Artist pin ${i + 1}`,
        html: PIN_SVG,
      });
      pin.addEventListener('click', () => {
        haptic(10);
        pin.classList.add('is-picked');
        storeRect(pin);
        setTimeout(() => go('artist-card/bhandrankar'), 180);
      });
      return pin;
    }));
  });
  return screen;
}

export function enter(el, dir) {
  el._ready.then(() => {
    // Coming back from an artist card, the map is already known: skip the 2s draw-in.
    if (REDUCED || dir === 'back' || !window.gsap || !el.isConnected) return;
    const path = el.querySelector('.state-shape');
    const len = path.getTotalLength();
    gsap.timeline()
      .fromTo(path, { strokeDasharray: len, strokeDashoffset: len, fillOpacity: 0, stroke: '#ffffff', strokeWidth: 1.4 },
        { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' })
      .to(path, { fillOpacity: 1, strokeWidth: 0, duration: .5, ease: 'power1.out' }, '-=.15')
      .from(el.querySelectorAll('.pin'), { y: -60, opacity: 0, duration: .6, stagger: .06, ease: 'bounce.out' }, '-=.35')
      .from(el.querySelector('.map-hint'), { opacity: 0, y: 8, duration: .4 }, '-=.2');
  });
}
