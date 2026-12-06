// Hash router: one screen at a time inside #app, with animated transitions.
// parseHash is pure so it can be unit-tested in Node.

export function parseHash(hash = '') {
  const parts = String(hash).replace(/^#/, '').split('/').filter(Boolean);
  if (!parts.length) return { name: 'home', params: [] };
  return { name: parts[0], params: parts.slice(1) };
}

const screens = new Map();
const listeners = new Set();
const stack = [];            // hashes visited in this tab, for back/forward direction
let current = null;          // { name, params, el, module, hash }
let transitioning = false;
let pendingRender = false;
let replacing = false;
let queuedReplace = null;
let queuedGo = null;

export function registerScreen(module) {
  screens.set(module.name, module);
}

export function onRouteChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function currentRoute() {
  return current ? { name: current.name, params: current.params } : null;
}

export function go(path) {
  if (transitioning) { queuedGo = path; return; }
  const target = '#' + String(path).replace(/^#/, '');
  if (target === location.hash) return;
  location.hash = target;
}

// Navigate without adding a history entry (e.g. next/previous song).
export function replace(path) {
  if (transitioning) { queuedReplace = path; return; }
  const target = '#' + String(path).replace(/^#/, '');
  if (target === (location.hash || '#home')) return;   // no hashchange would follow
  replacing = true;
  location.replace(target);
}

export function back() {
  if (stack.length > 1) history.back();
  else location.replace('#home');
}

export function start() {
  window.addEventListener('hashchange', render);
  render();
}

function direction(hash) {
  if (replacing) {
    replacing = false;
    stack[stack.length - 1] = hash;
    return 'forward';
  }
  if (stack.length > 1 && stack[stack.length - 2] === hash) {
    stack.pop();
    return 'back';
  }
  if (stack[stack.length - 1] !== hash) stack.push(hash);
  return 'forward';
}

function reduced() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

async function render() {
  if (transitioning) { pendingRender = true; return; }
  const hash = location.hash || '#home';
  const { name, params } = parseHash(hash);
  if (current && current.hash === hash) return;

  const module = screens.get(name);
  const el = module ? module.render(params) : null;
  if (!el) {
    if (hash !== '#home') location.replace('#home');
    return;
  }

  const dir = current ? direction(hash) : (stack.push(hash), 'none');
  const app = document.getElementById('app');
  const prev = current;
  current = { name, params, el, module, hash };
  for (const fn of listeners) fn(currentRoute(), dir);

  app.append(el);
  transitioning = true;
  try {
    module.enter?.(el, dir);
    if (prev) await transition(prev.el, el, dir);
  } finally {
    if (prev) {
      prev.module.leave?.(prev.el);
      prev.el.remove();
    }
    transitioning = false;
  }
  if (pendingRender) { pendingRender = false; render(); return; }
  if (queuedReplace) { const p = queuedReplace; queuedReplace = null; replace(p); return; }
  if (queuedGo) { const p = queuedGo; queuedGo = null; go(p); }
}

function transition(oldEl, newEl, dir) {
  if (reduced()) {
    oldEl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' });
    return newEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' }).finished;
  }
  const dx = dir === 'back' ? -1 : 1;
  oldEl.style.pointerEvents = 'none';
  oldEl.animate(
    [{ transform: 'translateX(0)', opacity: 1 }, { transform: `translateX(${-28 * dx}px)`, opacity: 0 }],
    { duration: 200, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' },
  );
  return newEl.animate(
    [{ transform: `translateX(${36 * dx}px)`, opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }],
    { duration: 300, easing: 'cubic-bezier(.16,1,.3,1)' },
  ).finished;
}
