import { h } from '../lib/dom.js';
import { go, currentRoute } from '../router.js';
import { comingSoon } from '../lib/toast.js';
import { REDUCED, haptic } from '../lib/motion.js';
import { filterByQuery } from '../lib/filter.js';
import { rotationFor, flickTurns, sliceCenter, SLICE_DEG } from '../lib/wheel-math.js';
import { GENRES, SONGS } from '../data.js';
import { songRow } from '../components/song-row.js';
import { backButton } from '../components/back-button.js';
import * as icons from '../components/icons.js';

export const name = 'search';

const RNB = 1;
const C = 200;          // SVG centre
const R = 198;          // wheel radius
const NS = 'http://www.w3.org/2000/svg';

const polar = (deg, r) => {
  const a = (deg * Math.PI) / 180;
  return [C + r * Math.sin(a), C - r * Math.cos(a)];
};

function wheelSVG() {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 400 400');
  svg.setAttribute('class', 'genre-wheel');
  svg.setAttribute('role', 'group');
  svg.setAttribute('aria-label', 'Genre wheel');
  const g = document.createElementNS(NS, 'g');
  g.setAttribute('class', 'wheel-rotor');
  GENRES.forEach((genre, i) => {
    const a0 = i * SLICE_DEG, a1 = a0 + SLICE_DEG;
    const [x0, y0] = polar(a0, R), [x1, y1] = polar(a1, R);
    const slice = document.createElementNS(NS, 'g');
    slice.setAttribute('class', `slice ${i % 2 ? 'slice--maroon' : 'slice--magenta'}`);
    slice.dataset.index = String(i);
    slice.setAttribute('role', 'button');
    slice.setAttribute('tabindex', '0');
    slice.setAttribute('aria-label', genre);
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', `M${C},${C} L${x0.toFixed(2)},${y0.toFixed(2)} A${R},${R} 0 0 1 ${x1.toFixed(2)},${y1.toFixed(2)} Z`);
    const [lx, ly] = polar(sliceCenter(i), R * 0.6);
    const text = document.createElementNS(NS, 'text');
    text.setAttribute('x', lx.toFixed(1));
    text.setAttribute('y', ly.toFixed(1));
    text.setAttribute('class', 'slice-label');
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('dominant-baseline', 'middle');
    text.dataset.x = lx.toFixed(1);
    text.dataset.y = ly.toFixed(1);
    text.textContent = genre;
    slice.append(path, text);
    g.append(slice);
  });
  svg.append(g);
  return svg;
}

export function render() {
  const input = h('input', { class: 'search-input', type: 'search', placeholder: 'Search artist or song', 'aria-label': 'Search artist or song', autocomplete: 'off' });
  const results = h('ul', { class: 'song-list search-results', hidden: true });
  const empty = h('p', { class: 'search-empty empty-note', hidden: true }, 'No matches');
  const wheel = wheelSVG();
  const spin = h('button', { type: 'button', class: 'spin-btn btn-outline' }, 'Spin');
  const explore = h('section', { class: 'explore' },
    h('h2', { class: 'explore-title' }, 'Explore Genres'),
    h('div', { class: 'wheel-wrap' },
      h('div', { class: 'wheel-pointer', 'aria-hidden': 'true' }),
      wheel),
    h('p', { class: 'wheel-hint' }, 'Swipe the wheel or tap a genre'),
    spin,
  );

  input.addEventListener('input', () => {
    const q = input.value;
    const hasQuery = q.trim().length > 0;
    explore.hidden = hasQuery;
    results.hidden = !hasQuery;
    if (!hasQuery) { empty.hidden = true; results.replaceChildren(); return; }
    const byTitle = filterByQuery(SONGS, q, 'title');
    const byArtist = filterByQuery(SONGS, q, 'artist');
    const found = [...new Map([...byTitle, ...byArtist].map(s => [s.id, s])).values()];
    const queue = found.map(s => s.id);
    results.replaceChildren(...found.map(s => songRow(s, { queue })));
    empty.hidden = found.length > 0;
  });

  return h('section', { class: 'screen screen-search', dataset: { screen: 'search' } },
    h('header', { class: 'search-top' },
      backButton(),
      h('label', { class: 'search-field search-main' }, h('span', { html: icons.search }), input)),
    explore,
    results,
    empty,
  );
}

export function enter(el) {
  const rotor = el.querySelector('.wheel-rotor');
  const labels = [...el.querySelectorAll('.slice-label')];
  const slices = [...el.querySelectorAll('.slice')];
  const wheel = el.querySelector('.genre-wheel');
  const state = { r: 0 };
  let busy = false;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  const here = () => currentRoute()?.name === 'search' && el.isConnected;
  el._cleanup = () => { timers.forEach(clearTimeout); timers.clear(); if (window.gsap) gsap.killTweensOf(state); };

  const apply = () => {
    rotor.setAttribute('transform', `rotate(${state.r} ${C} ${C})`);
    // Keep every label upright while the wheel turns.
    for (const t of labels) t.setAttribute('transform', `rotate(${-state.r} ${t.dataset.x} ${t.dataset.y})`);
  };
  apply();

  const select = i => {
    slices.forEach((s, j) => s.classList.toggle('is-selected', j === i));
  };

  const land = i => {
    if (!here()) return;
    select(i);
    haptic(12);
    if (i === RNB) {
      el.classList.add('is-landed');
      later(() => { if (here()) go('genre/rnb'); }, REDUCED ? 250 : 650);
    } else {
      comingSoon(GENRES[i]);
      later(() => { select(-1); busy = false; }, 900);
    }
  };

  const turnTo = (target, duration, ease, done) => {
    if (REDUCED || !window.gsap) {
      wheel.animate([{ opacity: 1 }, { opacity: .4 }, { opacity: 1 }], { duration: 300 });
      state.r = target; apply(); later(done, 150);
      return;
    }
    gsap.to(state, { r: target, duration, ease, onUpdate: apply, onComplete: done });
  };

  const spinToRnb = (direction = 1, velocity = 1800) => {
    if (busy) return;
    busy = true;
    select(-1);
    const turns = flickTurns(velocity);
    const target = direction >= 0
      ? rotationFor(RNB, state.r, turns)
      : rotationFor(RNB, state.r - (turns + 1) * 360);
    turnTo(target, 2.6 + Math.random() * 0.8, 'power4.out', () => land(RNB));
  };

  // Tap a slice: mint flash, rotate it under the pointer.
  slices.forEach((slice, i) => {
    const activate = () => {
      if (busy || dragMoved) return;
      busy = true;
      select(i);
      later(() => turnTo(rotationFor(i, state.r), 0.8, 'power3.inOut', () => land(i)), 180);
    };
    slice.addEventListener('click', activate);
    slice.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); } });
  });

  el.querySelector('.spin-btn').addEventListener('click', () => spinToRnb(1, 2400));

  // Drag / flick the wheel.
  let dragging = false, dragMoved = false, lastAngle = 0, samples = [];
  const angleAt = e => {
    const b = wheel.getBoundingClientRect();
    return (Math.atan2(e.clientX - (b.left + b.width / 2), -(e.clientY - (b.top + b.height / 2))) * 180) / Math.PI;
  };
  wheel.addEventListener('pointerdown', e => {
    if (busy) return;
    dragging = true; dragMoved = false;
    lastAngle = angleAt(e);
    samples = [{ t: performance.now(), r: state.r }];
  });
  wheel.addEventListener('pointermove', e => {
    if (!dragging) return;
    const a = angleAt(e);
    let d = a - lastAngle;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    lastAngle = a;
    state.r += d;
    if (!dragMoved && Math.abs(state.r - samples[0].r) > 4) {
      dragMoved = true;
      wheel.setPointerCapture(e.pointerId);   // capture only real drags so taps still reach slices
    }
    apply();
    samples.push({ t: performance.now(), r: state.r });
    if (samples.length > 6) samples.shift();
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    if (!dragMoved) return;                       // it was a tap; the slice handles it
    const first = samples[0], last = samples[samples.length - 1];
    const dt = Math.max(16, last.t - first.t) / 1000;
    const v = (last.r - first.r) / dt;
    spinToRnb(Math.sign(v) || 1, Math.max(Math.abs(v), 900));
    setTimeout(() => { dragMoved = false; }, 50);
  };
  wheel.addEventListener('pointerup', release);
  wheel.addEventListener('pointercancel', release);

  if (REDUCED || !window.gsap) return;
  state.r = -90; apply();
  gsap.timeline()
    .from(el.querySelector('.explore-title'), { y: 12, opacity: 0, duration: .45, ease: 'power2.out' })
    .from(el.querySelector('.wheel-wrap'), { scale: .6, opacity: 0, duration: .9, ease: 'expo.out' }, '-=.25')
    .to(state, { r: 0, duration: 1.1, ease: 'expo.out', onUpdate: apply }, '<')
    .from(el.querySelectorAll('.wheel-hint, .spin-btn'), { y: 10, opacity: 0, duration: .4, stagger: .08 }, '-=.6');
}

export function leave(el) {
  el._cleanup?.();
}
