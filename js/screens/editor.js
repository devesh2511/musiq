import { h } from '../lib/dom.js';
import { toast, comingSoon } from '../lib/toast.js';
import { REDUCED, haptic } from '../lib/motion.js';
import { getSong } from '../data.js';
import { backButton } from '../components/back-button.js';
import * as icons from '../components/icons.js';

export const name = 'editor';

export const FILTERS = {
  warm: 'sepia(.6) hue-rotate(-45deg) saturate(2.4) brightness(.88)',
  mono: 'grayscale(1) brightness(.82)',
  violet: 'sepia(.4) hue-rotate(-85deg) saturate(.85) brightness(.82)',
};

export const PENS = { mint: '#5BFFB8', white: '#FFFFFF', magenta: '#D600C7' };

const TOOLS = [
  { tool: 'filters', label: 'Filters', icon: icons.filters },
  { tool: 'pencil', label: 'Draw', icon: icons.pencil },
  { tool: 'text', label: 'Add text', icon: icons.text },
  { tool: 'save', label: 'Save', icon: icons.folderPlus },
  { tool: 'layout', label: 'Layouts', icon: icons.layout },
];

export function render([id]) {
  const song = getSong(id);
  if (!song || song.coverQuality !== 'large') return null;

  const thumbs = Object.entries(FILTERS).map(([key, css]) =>
    h('button', { type: 'button', class: 'filter-thumb', 'aria-pressed': 'false', 'aria-label': `${key} filter`, dataset: { filter: key } },
      h('img', { src: song.cover, alt: '', style: { filter: css } })));

  return h('section', { class: 'screen screen-editor', dataset: { screen: 'editor', songId: song.id } },
    h('header', { class: 'topbar editor-topbar' }, backButton()),
    h('div', { class: 'editor-body' },
      h('div', { class: 'editor-stage' },
        h('img', { class: 'editor-img', src: song.cover, alt: `${song.title} cover art`, draggable: 'false' }),
        h('canvas', { class: 'draw-layer', 'aria-label': 'Drawing layer' })),
      h('div', { class: 'filter-tray', hidden: true }, thumbs),
      h('div', { class: 'pen-tray', hidden: true, role: 'group', 'aria-label': 'Pen colour' },
        Object.entries(PENS).map(([key, hex], i) => h('button', {
          type: 'button', class: 'pen-swatch', 'aria-pressed': String(i === 0), 'aria-label': `${key} pen`,
          dataset: { color: key }, style: { '--pen': hex },
        }))),
      h('div', { class: 'toolbar', role: 'toolbar', 'aria-label': 'Cover tools' },
        TOOLS.map(t => h('button', {
          type: 'button', class: 'tool', 'aria-label': t.label, dataset: { tool: t.tool },
          ...(t.tool === 'filters' || t.tool === 'pencil' ? { 'aria-pressed': 'false' } : {}),
          html: t.icon,
        })))),
  );
}

// Local (unscaled) size of a CSS pixel on screen; the phone frame may be scaled on desktop.
const scaleOf = el => el.getBoundingClientRect().width / el.offsetWidth || 1;

function setupCanvas(stage, canvas, pen) {
  const ctx = canvas.getContext('2d');
  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const w = Math.round(canvas.offsetWidth * dpr), hgt = Math.round(canvas.offsetHeight * dpr);
    if (!w || (w === canvas.width && hgt === canvas.height)) return;
    let keep = null;
    if (canvas.width && canvas.height) {
      keep = document.createElement('canvas');
      keep.width = canvas.width; keep.height = canvas.height;
      keep.getContext('2d').drawImage(canvas, 0, 0);
    }
    canvas.width = w; canvas.height = hgt;
    if (keep) ctx.drawImage(keep, 0, 0, w, hgt);
  };
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  size();

  let drawing = false, last = null;
  const point = e => {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) * (canvas.width / r.width), (e.clientY - r.top) * (canvas.height / r.height)];
  };
  canvas.addEventListener('pointerdown', e => {
    if (!stage.classList.contains('is-drawing')) return;
    drawing = true; last = point(e);
    canvas.setPointerCapture(e.pointerId);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const color = pen();
    ctx.strokeStyle = color;
    ctx.lineWidth = 4 * (canvas.width / canvas.offsetWidth);
    ctx.shadowColor = color + '8C';
    ctx.shadowBlur = 6 * (canvas.width / canvas.offsetWidth);
    ctx.beginPath(); ctx.arc(last[0], last[1], ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill();
  });
  canvas.addEventListener('pointermove', e => {
    if (!drawing) return;
    const p = point(e);
    ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
    last = p;
  });
  const end = () => { drawing = false; last = null; };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  return () => ro.disconnect();
}

function addTextLayer(stage) {
  const layer = h('div', { class: 'text-layer', contenteditable: 'true', spellcheck: 'false', 'aria-label': 'Text label' }, 'musiq');
  const n = stage.querySelectorAll('.text-layer').length;
  layer.style.left = `${24 + (n % 4) * 8}%`;
  layer.style.top = `${38 + (n % 4) * 9}%`;
  stage.append(layer);

  let start = null;
  layer.addEventListener('pointerdown', e => {
    const s = scaleOf(stage);
    start = { x: e.clientX, y: e.clientY, left: layer.offsetLeft, top: layer.offsetTop, s, id: e.pointerId, dragging: false };
  });
  layer.addEventListener('pointermove', e => {
    if (!start) return;
    const dx = (e.clientX - start.x) / start.s, dy = (e.clientY - start.y) / start.s;
    if (!start.dragging) {
      if (Math.hypot(dx, dy) < 4) return;
      start.dragging = true;
      layer.setPointerCapture(start.id);
      layer.classList.add('is-dragging');
      layer.blur();
      window.getSelection()?.removeAllRanges();
    }
    const maxL = stage.clientWidth - layer.offsetWidth, maxT = stage.clientHeight - layer.offsetHeight;
    layer.style.left = `${Math.max(0, Math.min(maxL, start.left + dx))}px`;
    layer.style.top = `${Math.max(0, Math.min(maxT, start.top + dy))}px`;
  });
  const end = () => { if (start?.dragging) layer.classList.remove('is-dragging'); start = null; };
  layer.addEventListener('pointerup', end);
  layer.addEventListener('pointercancel', end);

  if (!REDUCED && window.gsap) gsap.from(layer, { scale: 1.8, opacity: 0, duration: .45, ease: 'back.out(2)' });
  return layer;
}

export function enter(el) {
  const stage = el.querySelector('.editor-stage');
  const img = el.querySelector('.editor-img');
  const tray = el.querySelector('.filter-tray');
  const tool = t => el.querySelector(`.tool[data-tool="${t}"]`);
  const penTray = el.querySelector('.pen-tray');
  let filter = null;
  let penColor = PENS.mint;

  const cleanupCanvas = setupCanvas(stage, el.querySelector('.draw-layer'), () => penColor);
  el.querySelectorAll('.pen-swatch').forEach(b => b.addEventListener('click', () => {
    penColor = PENS[b.dataset.color];
    el.querySelectorAll('.pen-swatch').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    haptic(8);
  }));

  const setFilter = key => {
    filter = filter === key ? null : key;
    img.style.filter = filter ? FILTERS[filter] : '';
    el.querySelectorAll('.filter-thumb').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
    haptic(8);
  };
  el.querySelectorAll('.filter-thumb').forEach(b => b.addEventListener('click', () => setFilter(b.dataset.filter)));

  tool('filters').addEventListener('click', () => {
    const open = tray.hidden;
    tray.hidden = !open;
    tool('filters').setAttribute('aria-pressed', String(open));
    if (open && !REDUCED && window.gsap) {
      gsap.fromTo(tray.children, { y: 36, opacity: 0, scale: .9 }, { y: 0, opacity: 1, scale: 1, duration: .45, stagger: .06, ease: 'back.out(1.8)', clearProps: 'transform,opacity' });
    }
  });
  tool('pencil').addEventListener('click', () => {
    const on = !stage.classList.contains('is-drawing');
    stage.classList.toggle('is-drawing', on);
    tool('pencil').setAttribute('aria-pressed', String(on));
    penTray.hidden = !on;
    if (on && !REDUCED && window.gsap) gsap.from(penTray.children, { scale: 0, duration: .35, stagger: .05, ease: 'back.out(2.5)', clearProps: 'transform' });
  });
  tool('text').addEventListener('click', () => addTextLayer(stage));
  tool('save').addEventListener('click', () => { haptic(15); toast('Saved to your designs'); });
  tool('layout').addEventListener('click', () => comingSoon('Layouts'));

  el._cleanup = cleanupCanvas;

  if (REDUCED || !window.gsap) return;
  gsap.timeline()
    .from(stage, { scale: .9, opacity: 0, duration: .6, ease: 'expo.out' })
    .from(el.querySelectorAll('.tool'), { y: 14, opacity: 0, duration: .35, stagger: .05, ease: 'back.out(2)' }, '-=.3');
}

export function leave(el) {
  el._cleanup?.();
}
