import { h } from '../lib/dom.js';
import { REDUCED, haptic } from '../lib/motion.js';
import { toast } from '../lib/toast.js';
import { COMMUNITY_CARDS } from '../data.js';
import { backButton } from '../components/back-button.js';

export const name = 'communities';

const BURST_COLORS = ['#5BFFB8', '#D600C7', '#ffffff', '#720000'];

function burst(from) {
  if (REDUCED || !window.gsap) return;
  const host = from.closest('.screen');
  const b = from.getBoundingClientRect();
  const hb = host.getBoundingClientRect();
  // The phone frame may be scaled; convert to local (unscaled) coordinates.
  const scale = hb.width / host.offsetWidth || 1;
  const cx = (b.left + b.width / 2 - hb.left) / scale;
  const cy = (b.top + b.height / 2 - hb.top) / scale + host.scrollTop;
  const dots = Array.from({ length: 28 }, (_, i) => {
    const d = h('span', { class: 'burst-dot', 'aria-hidden': 'true' });
    d.style.left = `${cx}px`;
    d.style.top = `${cy}px`;
    d.style.background = BURST_COLORS[i % BURST_COLORS.length];
    if (i % 3 === 0) d.style.borderRadius = '1px';
    host.append(d);
    return d;
  });
  dots.forEach((d, i) => {
    const angle = (i / dots.length) * Math.PI * 2 + Math.random() * 0.4;
    const dist = 70 + Math.random() * 90;
    gsap.fromTo(d, { x: 0, y: 0, scale: 1, opacity: 1, rotation: 0 }, {
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist - 40,
      rotation: Math.random() * 360,
      scale: .4, opacity: 0,
      duration: .9 + Math.random() * .4, ease: 'power3.out',
      onComplete: () => d.remove(),
    });
  });
}

export function render() {
  const join = h('button', { type: 'button', class: 'join-btn btn-outline', 'aria-pressed': 'false' }, 'JOIN');
  join.addEventListener('click', () => {
    if (join.getAttribute('aria-pressed') === 'true') return;
    join.setAttribute('aria-pressed', 'true');
    join.textContent = "You're in!";
    haptic(20);
    burst(join);
    toast('Welcome to the community');
  });

  return h('section', { class: 'screen screen-communities', dataset: { screen: 'communities' } },
    h('header', { class: 'topbar communities-band' },
      backButton(),
      h('h1', { class: 'communities-title' }, 'Communities')),
    h('ul', { class: 'community-list' },
      COMMUNITY_CARDS.map(c => h('li', { class: 'community-card' },
        h('img', { class: 'cc-icon', src: c.icon, alt: '', width: 56, height: 56 }),
        h('div', { class: 'cc-panel' },
          h('h2', { class: 'cc-title' }, c.title),
          h('p', { class: 'cc-body' }, c.body))))),
    h('div', { class: 'join-wrap' }, join),
  );
}

export function enter(el) {
  if (REDUCED || !window.gsap) return;
  const q = s => el.querySelectorAll(s);
  // Three keyframes from the design: bodies (17) → titles (11) → JOIN (15).
  gsap.timeline()
    .from(q('.cc-panel'), { x: 28, opacity: 0, duration: .5, stagger: .07, ease: 'power3.out' })
    .from(q('.cc-icon'), { scale: .4, opacity: 0, rotation: -20, duration: .55, stagger: .07, ease: 'back.out(2)' }, '<.1')
    .from(q('.cc-title'), { y: 10, opacity: 0, clipPath: 'inset(0 100% 0 0)', duration: .5, stagger: .1, ease: 'power2.out' }, '+=.15')
    .from(q('.join-btn'), { y: 80, opacity: 0, duration: .7, ease: 'back.out(1.6)' }, '+=.1');
}
