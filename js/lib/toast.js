import { h } from './dom.js';

let timer = null;

export function toast(message, { ms = 2000 } = {}) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  clearTimeout(timer);
  root.replaceChildren();
  const el = h('div', { class: 'toast' }, message);
  root.append(el);
  requestAnimationFrame(() => el.classList.add('is-in'));
  timer = setTimeout(() => {
    el.classList.remove('is-in');
    el.classList.add('is-out');
    setTimeout(() => el.remove(), 220);
  }, ms);
}

export function comingSoon(label) {
  toast(`${label} is coming soon`);
}
