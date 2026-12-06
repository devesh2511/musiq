import { h } from '../lib/dom.js';
import { toast } from '../lib/toast.js';
import { haptic, REDUCED } from '../lib/motion.js';
import { filterByQuery } from '../lib/filter.js';
import { openOverlay, closeOverlay } from '../lib/overlay.js';
import { CONTACTS } from '../data.js';
import * as icons from './icons.js';

let nodes = null;

export function openShareSheet({ context } = {}) {
  if (nodes) return;
  const root = document.getElementById('overlay-root');
  let selected = null;

  const scrim = h('div', { class: 'scrim scrim--share' });
  const input = h('input', { class: 'share-search', type: 'search', placeholder: 'Search friends', 'aria-label': 'Search friends', autocomplete: 'off' });
  const list = h('ul', { class: 'contact-list', role: 'listbox', 'aria-label': 'Friends' });
  const empty = h('p', { class: 'share-empty empty-note', hidden: true }, 'No matches');
  const confirm = h('button', { type: 'button', class: 'share-confirm btn-outline', disabled: true }, 'SHARE');
  const handle = h('div', { class: 'sheet-handle', 'aria-hidden': 'true' });
  const sheet = h('div', { class: 'sheet share-sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': context ? `Share ${context.title}` : 'Share' },
    handle,
    h('label', { class: 'search-field share-field' }, h('span', { html: icons.search }), input),
    list, empty,
    h('div', { class: 'share-actions' }, confirm),
  );

  const draw = () => {
    const shown = filterByQuery(CONTACTS, input.value);
    list.replaceChildren(...shown.map((c, i) => {
      const li = h('li', { class: 'contact row-card', role: 'option', 'aria-selected': String(selected === c.id), dataset: { id: c.id }, style: { '--i': i }, tabindex: 0 },
        h('img', { class: 'contact-avatar', src: c.avatar, alt: '', width: 52, height: 52 }),
        h('span', { class: 'contact-name' }, c.name));
      const pick = () => {
        selected = c.id;
        haptic(8);
        list.querySelectorAll('.contact').forEach(el => el.setAttribute('aria-selected', String(el.dataset.id === selected)));
        confirm.disabled = false;
        confirm.classList.replace('btn-outline', 'btn-mint');
      };
      li.addEventListener('click', pick);
      li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
      return li;
    }));
    empty.hidden = shown.length > 0;
  };
  input.addEventListener('input', draw);
  draw();

  confirm.addEventListener('click', () => {
    const person = CONTACTS.find(c => c.id === selected);
    if (!person) return;
    haptic(15);
    closeOverlay();
    toast(`Shared with ${person.name}`);
  });
  scrim.addEventListener('click', () => closeOverlay());

  // Drag the sheet down to dismiss.
  let startY = null;
  handle.addEventListener('pointerdown', e => { startY = e.clientY; handle.setPointerCapture(e.pointerId); sheet.style.transition = 'none'; });
  handle.addEventListener('pointermove', e => {
    if (startY === null) return;
    sheet.style.transform = `translateY(${Math.max(0, e.clientY - startY)}px)`;
  });
  handle.addEventListener('pointerup', e => {
    if (startY === null) return;
    const dy = e.clientY - startY;
    startY = null;
    sheet.style.transition = '';
    if (dy > 80) closeOverlay();
    else sheet.style.transform = '';
  });

  root.append(scrim, sheet);
  document.getElementById('app').classList.add('is-behind-sheet');
  nodes = { scrim, sheet };
  openOverlay(closeShareSheet, { focus: input });
  if (!REDUCED && window.gsap) {
    gsap.from(list.children, { y: 14, opacity: 0, duration: .35, stagger: .04, delay: .12, ease: 'power2.out' });
  }
}

export function closeShareSheet() {
  if (!nodes) return;
  const { scrim, sheet } = nodes;
  nodes = null;
  document.getElementById('app').classList.remove('is-behind-sheet');
  scrim.remove();
  sheet.classList.add('is-out');
  setTimeout(() => sheet.remove(), 260);
}
