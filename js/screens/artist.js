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

  return h('section', { class: 'screen screen-artist', dataset: { screen: 'artist' } },
    h('div', { class: 'bio-bg bio-bg--flat', 'aria-hidden': 'true' }),
    h('div', { class: 'bio-bg bio-bg--grad', 'aria-hidden': 'true' }),
    h('div', { class: 'artist-corner' }, backMint, chevron),
    h('p', { class: 'hint', 'aria-hidden': 'true' },
      h('span', { class: 'hint-a' }, 'Click profile'), ' ', h('span', { class: 'hint-b' }, 'to know more')),
    h('div', { class: 'photo-wrap' },
      h('div', { class: 'vinyl', 'aria-hidden': 'true' },
        h('div', { class: 'vinyl-disc', html: vinylSVG({ size: 184 }) }),
        h('span', { class: 'vinyl-arrow', html: icons.curvedArrow })),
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

export function enter(el) {
  const q = s => el.querySelector(s);
  const backMint = q('.back-btn--mint');
  const chevron = q('.back-btn.chevron');
  const vinylDisc = q('.vinyl-disc');
  let spin = null;
  let open = false;

  const setControls = bio => { backMint.hidden = bio; chevron.hidden = !bio; };

  gsap.set([q('.vinyl'), q('.bio-panel'), q('.city-stamp-wrap'), q('.bio-bg--flat'), q('.bio-bg--grad')], { autoAlpha: 0 });

  const tl = gsap.timeline({
    paused: true,
    onReverseComplete: () => {
      el.classList.remove('is-bio');
      spin?.kill(); spin = null;
      gsap.set(vinylDisc, { rotation: 0 });
    },
  });
  tl.to([q('.profile-rest'), q('.hint')], { autoAlpha: 0, duration: .3, ease: 'power2.in' })
    .to(q('.photo-wrap'), { x: -38, duration: .55, ease: 'power3.inOut' }, .15)
    .fromTo(q('.vinyl'), { autoAlpha: 0, x: -92 }, { autoAlpha: 1, x: 0, duration: .6, ease: 'back.out(1.4)' }, .45)       // frame 6
    .to(q('.bio-bg--flat'), { autoAlpha: 1, duration: .35, ease: 'power1.out' }, 1.0)                                       // frame 7
    .to(q('.bio-bg--grad'), { autoAlpha: 1, duration: .45, ease: 'power1.inOut' }, 1.35)                                    // frame 8
    .fromTo(q('.bio-panel'), { autoAlpha: 1, scaleY: 0 }, { scaleY: 1, duration: .6, ease: 'expo.out' }, 1.4)
    .fromTo(q('.bio-text'), { clipPath: 'inset(0 0 100% 0)', y: 8 }, { clipPath: 'inset(0 0 0% 0)', y: 0, duration: 1.1, ease: 'power2.out' }, 1.75) // frame 9
    .fromTo(q('.city-stamp-wrap'), { autoAlpha: 0, scale: 2.4, rotation: -60 },
      { autoAlpha: 1, scale: 1, rotation: 0, duration: .5, ease: 'back.out(2.2)', onComplete: () => open && haptic(20) }, 2.3);

  const openBio = () => {
    if (open) return;
    open = true;
    el.scrollTo({ top: 0 });
    el.classList.add('is-bio');
    setControls(true);
    if (!REDUCED) spin = gsap.to(vinylDisc, { rotation: 360, duration: 3.2, ease: 'none', repeat: -1 });
    tl.timeScale(1);
    if (REDUCED) tl.progress(1); else tl.play();
    openOverlay(closeBio);
  };
  const closeBio = () => {
    if (!open) return;
    open = false;
    setControls(false);
    if (REDUCED) { tl.progress(0); tl.eventCallback('onReverseComplete')(); }
    else tl.timeScale(1.8).reverse();
  };

  q('.artist-photo').addEventListener('click', openBio);
  el._cleanup = () => { tl.kill(); spin?.kill(); };

  if (REDUCED) return;
  gsap.timeline()
    .from(q('.photo-wrap'), { y: 18, opacity: 0, scale: .96, duration: .6, ease: 'expo.out' })
    .from(el.querySelectorAll('.artist-name, .listeners, .artist-actions'), { y: 10, opacity: 0, duration: .4, stagger: .06, ease: 'power2.out' }, '-=.35')
    .from(el.querySelectorAll('.artist-songs .song-row'), { x: 20, opacity: 0, duration: .4, stagger: .05, ease: 'power2.out' }, '-=.2');
}

export function leave(el) {
  el._cleanup?.();
}
