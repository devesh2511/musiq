// Remember where a tapped element was, so the next screen can grow from it.
const KEY = 'musiq:fromRect';

export function storeRect(el) {
  const r = el.getBoundingClientRect();
  try { sessionStorage.setItem(KEY, JSON.stringify({ x: r.left, y: r.top, w: r.width, h: r.height })); } catch { /* ignore */ }
}

export function takeRect() {
  try {
    const v = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return v ? JSON.parse(v) : null;
  } catch { return null; }
}

// GSAP "FLIP": animate `el` from the stored rect to where it is now.
export function growFrom(el, rect, { duration = 0.7, ease = 'expo.out' } = {}) {
  if (!rect || !window.gsap) return false;
  const to = el.getBoundingClientRect();
  if (!to.width) return false;
  gsap.from(el, {
    x: rect.x + rect.w / 2 - (to.left + to.width / 2),
    y: rect.y + rect.h / 2 - (to.top + to.height / 2),
    scale: rect.w / to.width,
    duration, ease, clearProps: 'transform',
  });
  return true;
}
