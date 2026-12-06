// Tiny DOM helpers.

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k === 'style' && typeof v === 'object') {
      // Object.assign drops custom properties ('--i', '--pen'), so set those explicitly.
      for (const [prop, val] of Object.entries(v)) {
        if (prop.startsWith('--')) el.style.setProperty(prop, String(val));
        else el.style[prop] = val;
      }
    }
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children) {
    if (c == null || c === false) continue;
    if (Array.isArray(c)) append(el, c);
    else el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

export const qs = (sel, root = document) => root.querySelector(sel);

export const PRESS_MS = 180;

// Mint "pressed" flash from the prototype, then run the action once.
// Further taps are ignored while the flash is pending.
export function onTap(el, handler, { flash = true } = {}) {
  let pending = false;
  el.addEventListener('click', ev => {
    ev.stopPropagation();
    if (pending) return;
    if (!flash) { handler(ev); return; }
    pending = true;
    el.classList.add('is-pressed');
    setTimeout(() => {
      el.classList.remove('is-pressed');
      pending = false;
      handler(ev);
    }, PRESS_MS);
  });
  return el;
}
