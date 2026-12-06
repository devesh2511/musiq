import { h, onTap } from '../lib/dom.js';
import { comingSoon } from '../lib/toast.js';
import { REDUCED } from '../lib/motion.js';
import { filterByQuery, filterByCategory } from '../lib/filter.js';
import { DESIGN_ITEMS } from '../data.js';
import { backButton } from '../components/back-button.js';
import * as icons from '../components/icons.js';

export const name = 'design';

const CHIPS = [
  { label: 'Album Art', cat: 'Album Art' },
  { label: 'Merch', cat: 'Merch' },
  { label: 'Posters', cat: 'Poster' },
];

const initialsOf = n => n.replace(/[^A-Za-z ]/g, ' ').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();

export function render() {
  const input = h('input', { class: 'design-search', type: 'search', placeholder: 'Search artist or project', 'aria-label': 'Search artist or project', autocomplete: 'off' });
  const empty = h('p', { class: 'design-empty empty-note', hidden: true }, 'No matches');
  let active = null;

  const rowEls = DESIGN_ITEMS.map((item, i) => {
    const tile = item.thumb
      ? h('img', { class: 'design-thumb', src: item.thumb, alt: '' })
      : h('span', { class: `design-thumb initials initials--${i % 3}`, 'aria-hidden': 'true' }, initialsOf(item.name));
    const card = h('button', { type: 'button', class: 'design-card row-card' },
      h('span', { class: 'design-name' }, item.name),
      h('span', { class: 'design-cat' }, item.category));
    onTap(card, () => comingSoon(item.name));
    const li = h('li', { class: 'design-row', dataset: { name: item.name } }, tile, card);
    li._item = item;
    return li;
  });
  const list = h('ul', { class: 'design-list' }, rowEls);

  const apply = () => {
    const shown = new Set(filterByCategory(filterByQuery(DESIGN_ITEMS, input.value), active));
    const animate = !REDUCED && window.gsap && list.isConnected;
    const before = new Map();
    if (animate) for (const li of rowEls) if (li.isConnected) before.set(li, li.getBoundingClientRect().top);
    // Keep only matching rows in the DOM, in their original order.
    list.replaceChildren(...rowEls.filter(li => shown.has(li._item)));
    empty.hidden = shown.size > 0;
    if (!animate) return;
    for (const li of list.children) {
      gsap.killTweensOf(li);
      if (before.has(li)) {
        const dy = before.get(li) - li.getBoundingClientRect().top;
        if (Math.abs(dy) > 1) gsap.fromTo(li, { y: dy }, { y: 0, duration: .45, ease: 'power3.out' });
      } else {
        gsap.fromTo(li, { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: .4, ease: 'power3.out', clearProps: 'opacity,transform' });
      }
    }
  };

  const chipEls = CHIPS.map(({ label, cat }) => {
    const chip = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false', dataset: { cat } }, label);
    chip.addEventListener('click', () => {
      active = active === cat ? null : cat;
      chipEls.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.cat === active)));
      apply();
    });
    return chip;
  });
  input.addEventListener('input', apply);

  return h('section', { class: 'screen screen-design', dataset: { screen: 'design' } },
    h('header', { class: 'topbar design-topbar' }, backButton()),
    h('label', { class: 'search-field design-field' }, h('span', { html: icons.search }), input),
    h('div', { class: 'chip-row', role: 'group', 'aria-label': 'Filter by type' }, chipEls),
    list, empty,
  );
}

export function enter(el) {
  if (REDUCED || !window.gsap) return;
  gsap.timeline()
    .from(el.querySelectorAll('.chip'), { y: 12, opacity: 0, duration: .4, stagger: .06, ease: 'back.out(2)' })
    .from(el.querySelectorAll('.design-row'), { x: 30, opacity: 0, duration: .45, stagger: .05, ease: 'power3.out', clearProps: 'opacity,transform' }, '-=.2');
}
