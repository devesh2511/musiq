import { h, onTap } from '../lib/dom.js';
import { go } from '../router.js';
import { comingSoon } from '../lib/toast.js';
import { REDUCED, haptic } from '../lib/motion.js';
import { openOverlay, closeOverlay } from '../lib/overlay.js';
import * as np from '../lib/now-playing.js';
import { ARTISTS, getSong } from '../data.js';
import { songRow } from '../components/song-row.js';
import { backButton } from '../components/back-button.js';
import { openShareSheet } from '../components/share-sheet.js';
import { vinylSVG } from '../components/vinyl.js';
import { attachSpin } from '../components/spin-drag.js';
import { REVEAL_DEG, revealProgress } from '../lib/disc-math.js';
import * as icons from '../components/icons.js';

export const name = 'artist';

function bioParagraph(text) {
  const [before, after] = text.split('Azadi Records');
  const link = h('button', { type: 'button', class: 'bio-link' }, 'Azadi Records');
  link.addEventListener('click', () => comingSoon('Azadi Records'));
  return h('p', { class: 'bio-text' }, before, link, after);
}

export function render([id]) {
  const a = ARTISTS[id];
  if (id !== 'dizlaw' || !a) return null;

  const follow = h('button', { type: 'button', class: 'follow-btn pill-btn', 'aria-pressed': 'false' }, 'Follow');
  follow.addEventListener('click', () => {
    const on = follow.getAttribute('aria-pressed') !== 'true';
    follow.setAttribute('aria-pressed', String(on));
    follow.textContent = on ? 'Following' : 'Follow';
    follow.classList.remove('pop'); void follow.offsetWidth; follow.classList.add('pop');
    if (on) haptic();
  });
  const share = h('button', { type: 'button', class: 'artist-share pill-btn' }, 'Share');
  share.addEventListener('click', () => openShareSheet({ context: { title: a.name } }));

  const release = getSong(a.newRelease);
  const releaseCard = h('button', { type: 'button', class: 'release-card', 'aria-label': `Play new release ${release.title}` },
    h('img', { src: release.cover, alt: '' }));
  onTap(releaseCard, () => { np.setQueue([release.id], 0); go(`player/${release.id}`); }, { flash: false });

  const photo = h('button', { type: 'button', class: 'artist-photo', 'aria-label': `About ${a.name}` },
    h('img', { src: a.photo, alt: `${a.name} performing` }));

  const backMint = backButton({ variant: 'mint' });
  const chevron = backButton({ variant: 'chevron', label: 'Close bio', onBack: () => closeOverlay() });
  chevron.hidden = true;

  return h('section', { class: 'screen screen-artist', dataset: { screen: 'artist', reveal: '0' } },
    h('div', { class: 'bio-bg bio-bg--flat', 'aria-hidden': 'true' }),
    h('div', { class: 'bio-bg bio-bg--grad', 'aria-hidden': 'true' }),
    h('div', { class: 'artist-corner' }, backMint, chevron),
    h('p', { class: 'hint', 'aria-hidden': 'true' },
      h('span', { class: 'hint-a' }, 'Click profile'), ' ', h('span', { class: 'hint-b' }, 'to know more')),
    h('div', { class: 'photo-wrap' },
      h('div', { class: 'vinyl', 'aria-hidden': 'true' },
        h('div', { class: 'vinyl-disc', html: vinylSVG({ size: 184, bright: true }) }),
        h('span', { class: 'vinyl-arrow', html: icons.curvedArrow })),
      h('span', { class: 'spin-hint', 'aria-hidden': 'true' }, 'Spin the record'),
      photo,
      h('div', { class: 'bio-panel' }, bioParagraph(a.bio)),
    ),
    h('div', { class: 'profile-rest' },
      h('h1', { class: 'artist-name' }, a.name),
      h('p', { class: 'listeners' }, a.listeners),
      h('div', { class: 'artist-actions' }, follow, share),
      h('ul', { class: 'song-list artist-songs' }, a.songs.map(s => songRow(getSong(s), { queue: a.songs }))),
      h('h2', { class: 'releases-title' }, 'New releases'),
      releaseCard,
    ),
    h('div', { class: 'city-stamp-wrap', 'aria-hidden': 'true' },
      h('div', { class: 'stamp-diamond' }, h('span', { class: 'stamp-ring' })),
      h('span', { class: 'city-stamp' }, a.city)),
  );
}

const SPIN_AT = 1.05;      // s into the bio timeline: the record has rolled in and waits for a finger
const AUTO_COMPLETE = 0.85;

export function enter(el) {
  const q = s => el.querySelector(s);
  const backMint = q('.back-btn--mint');
  const chevron = q('.back-btn.chevron');
  const vinylDisc = q('.vinyl-disc');
  let idle = null;          // the record's idle spin, once the card is fully revealed
  let intro = null;         // the tween that plays the timeline up to the record's arrival
  let open = false;
  let done = false;
  let deg = 0, rot = 0, stage = 0;

  const setControls = bio => { backMint.hidden = bio; chevron.hidden = !bio; };
  const setReveal = p => { el.dataset.reveal = String(Math.round(p * 100)); };

  gsap.set([q('.vinyl'), q('.bio-panel'), q('.city-stamp-wrap'), q('.bio-bg--flat'), q('.bio-bg--grad')], { autoAlpha: 0 });

  const reset = () => {
    idle?.kill(); idle = null;
    deg = 0; rot = 0; stage = 0; done = false;
    gsap.set(vinylDisc, { rotation: 0 });
    setReveal(0);
    el.classList.remove('is-spin-ready');
  };

  // Storyboard from the Figma frames (Artist discovery 6–9). Up to SPIN_AT it plays by itself;
  // from 'spin' to 'revealed' it follows the record under the finger; the stamp is the payoff.
  const tl = gsap.timeline({
    paused: true,
    onReverseComplete: () => { el.classList.remove('is-bio'); reset(); },
  });
  tl.to([q('.profile-rest'), q('.hint')], { autoAlpha: 0, duration: .3, ease: 'power2.in' })
    .to(q('.photo-wrap'), { x: -38, duration: .55, ease: 'power3.inOut' }, .15)
    .fromTo(q('.vinyl'), { autoAlpha: 0, x: -92 }, { autoAlpha: 1, x: 0, duration: .6, ease: 'back.out(1.4)' }, .45)       // frame 6
    .addLabel('spin', SPIN_AT)
    .to(q('.bio-bg--flat'), { autoAlpha: 1, duration: .35, ease: 'none' }, 'spin')                                         // frame 7
    .to(q('.bio-bg--grad'), { autoAlpha: 1, duration: .45, ease: 'none' }, 'spin+=.35')                                    // frame 8
    .fromTo(q('.bio-panel'), { autoAlpha: 1, scaleY: 0 }, { scaleY: 1, duration: .6, ease: 'power2.out' }, 'spin+=.4')
    .fromTo(q('.bio-text'), { clipPath: 'inset(0 0 100% 0)', y: 8 }, { clipPath: 'inset(0 0 0% 0)', y: 0, duration: 1.1, ease: 'none' }, 'spin+=.75') // frame 9
    .addLabel('revealed')
    .fromTo(q('.city-stamp-wrap'), { autoAlpha: 0, scale: 2.4, rotation: -60 },
      { autoAlpha: 1, scale: 1, rotation: 0, duration: .5, ease: 'back.out(2.2)', onComplete: () => open && haptic(20) }, 'revealed');
  const REVEALED = tl.labels.revealed;
  const STAGES = [0, .35, .4, .75].map(t => SPIN_AT + t);   // flat, gradient, card, text: a tick as each begins

  const complete = () => {
    if (!open || done) return;
    done = true;
    setReveal(1);
    el.classList.remove('is-spin-ready');
    intro?.kill();
    if (REDUCED) { tl.progress(1); return; }
    tl.timeScale(1).play();
    idle = gsap.to(vinylDisc, { rotation: '+=360', duration: 3.2, ease: 'none', repeat: -1 });
  };

  const turn = d => {
    if (!open || done) return;
    deg = REVEAL_DEG * revealProgress(deg + d);   // clamped: spinning back past the start stores nothing
    rot += d;
    gsap.set(vinylDisc, { rotation: rot });
    const p = revealProgress(deg);
    const t = SPIN_AT + p * (REVEALED - SPIN_AT);
    const now = STAGES.filter(s => t > s).length;
    if (now > stage) { np.getEngine().tick(); haptic(5); }
    stage = now;
    tl.time(t);
    setReveal(p);
    if (d !== 0) el.classList.remove('is-spin-ready');
    if (p >= AUTO_COMPLETE) complete();
  };

  // The photo covers half the record, so while the bio is open the whole photo + record area
  // turns it (angles are measured around the record's centre).
  let justSpun = false;     // a drag that ended on the photo must not count as a tap on it
  const detachSpin = attachSpin({
    surface: q('.photo-wrap'), rotor: vinylDisc,
    guard: () => open,
    onGrab: () => {
      justSpun = true;
      // A fast finger never fights the intro: jump to where the record waits.
      if (intro?.isActive()) { intro.kill(); tl.time(SPIN_AT); }
    },
    onTurn: turn,
  });
  // Cleared on the next press (not on a timer): on touch the drag's trailing click can arrive late.
  q('.photo-wrap').addEventListener('pointerdown', () => { justSpun = false; }, true);

  const openBio = () => {
    if (justSpun) return;
    if (open) { complete(); return; }      // tapping the photo again (or Enter) finishes the reveal
    open = true;
    reset();
    el.scrollTo({ top: 0 });
    el.classList.add('is-bio', 'is-spin-ready');
    setControls(true);
    tl.timeScale(1);
    if (REDUCED) tl.time(SPIN_AT);
    else intro = tl.tweenTo('spin');
    openOverlay(closeBio);
  };
  const closeBio = () => {
    if (!open) return;
    open = false;
    intro?.kill();
    setControls(false);
    el.classList.remove('is-spin-ready');
    if (REDUCED) { tl.progress(0); tl.eventCallback('onReverseComplete')(); }
    else tl.timeScale(1.8).reverse();
  };

  q('.artist-photo').addEventListener('click', openBio);
  el._cleanup = () => { tl.kill(); idle?.kill(); intro?.kill(); detachSpin(); };

  if (REDUCED) return;
  gsap.timeline()
    .from(q('.photo-wrap'), { y: 18, opacity: 0, scale: .96, duration: .6, ease: 'expo.out' })
    .from(el.querySelectorAll('.artist-name, .listeners, .artist-actions'), { y: 10, opacity: 0, duration: .4, stagger: .06, ease: 'power2.out' }, '-=.35')
    .from(el.querySelectorAll('.artist-songs .song-row'), { x: 20, opacity: 0, duration: .4, stagger: .05, ease: 'power2.out' }, '-=.2');
}

export function leave(el) {
  el._cleanup?.();
}
