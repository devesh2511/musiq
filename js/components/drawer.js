import { h, onTap } from '../lib/dom.js';
import { go } from '../router.js';
import { comingSoon } from '../lib/toast.js';
import { openOverlay, closeOverlay } from '../lib/overlay.js';

const ITEMS = [
  { label: 'Communities', route: 'communities' },
  { label: 'Regional', route: 'regional' },
  { label: 'Design & more', route: 'design' },
  { label: 'Gigs & more' },
  { label: 'Settings' },
];

let nodes = null;

export function openDrawer() {
  if (nodes) return;
  const root = document.getElementById('overlay-root');
  const scrim = h('div', { class: 'scrim scrim--drawer' });
  const panel = h('nav', { class: 'drawer', 'aria-label': 'Menu' },
    h('ul', { class: 'drawer-list' }, ITEMS.map((item, i) => {
      const btn = h('button', { type: 'button', class: 'drawer-item row-card', style: { '--i': i } }, item.label);
      onTap(btn, () => {
        if (item.route) closeOverlay(() => go(item.route));
        else comingSoon(item.label);
      });
      return h('li', {}, btn);
    })),
  );
  scrim.addEventListener('click', () => closeOverlay());
  root.append(scrim, panel);
  nodes = { scrim, panel };
  document.getElementById('app').classList.add('is-behind-drawer');
  openOverlay(closeDrawer, { focus: panel.querySelector('.drawer-item') });
}

export function closeDrawer() {
  if (!nodes) return;
  const { scrim, panel } = nodes;
  nodes = null;
  document.getElementById('app').classList.remove('is-behind-drawer');
  scrim.remove();
  panel.classList.add('is-out');
  panel.addEventListener('animationend', () => panel.remove(), { once: true });
  setTimeout(() => panel.remove(), 400);
}
