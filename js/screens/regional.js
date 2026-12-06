import { h, onTap } from '../lib/dom.js';
import { go } from '../router.js';
import { comingSoon } from '../lib/toast.js';
import { REDUCED } from '../lib/motion.js';
import { filterByQuery } from '../lib/filter.js';
import { STATES } from '../data.js';
import { backButton } from '../components/back-button.js';
import * as icons from '../components/icons.js';

export const name = 'regional';

export function render() {
  const input = h('input', { class: 'state-search', type: 'search', placeholder: 'Search a state', 'aria-label': 'Search a state', autocomplete: 'off' });
  const list = h('ul', { class: 'state-list' });
  const empty = h('p', { class: 'state-empty empty-note', hidden: true }, 'No matches');
  const items = STATES.map(name => ({ name }));

  const draw = () => {
    const shown = filterByQuery(items, input.value);
    list.replaceChildren(...shown.map(({ name: state }, i) => {
      const row = h('button', { type: 'button', class: 'state-row row-card', style: { '--i': i } }, state);
      onTap(row, () => (state === 'Gujarat' ? go('map/gujarat') : comingSoon(state)));
      return h('li', {}, row);
    }));
    empty.hidden = shown.length > 0;
  };
  input.addEventListener('input', draw);
  draw();

  return h('section', { class: 'screen screen-regional', dataset: { screen: 'regional' } },
    h('header', { class: 'topbar regional-topbar' }, backButton(), h('p', { class: 'topbar-title' }, 'Search the state')),
    h('label', { class: 'search-field state-field' }, h('span', { html: icons.search }), input),
    list, empty,
  );
}

export function enter(el) {
  if (REDUCED || !window.gsap) return;
  gsap.from(el.querySelectorAll('.state-row'), { x: -30, opacity: 0, duration: .45, stagger: .05, ease: 'power3.out', delay: .1 });
}
